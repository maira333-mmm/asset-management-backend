const pool = require('../config/db');

// GET /api/finance/requests
exports.getPendingFinance = async (req, res) => {
  try {
    const thresholdRes = await pool.query(
      `SELECT senior_approval_threshold FROM system_settings ORDER BY id ASC LIMIT 1`
    );
    const FINANCE_THRESHOLD = Number(
      thresholdRes.rows[0]?.senior_approval_threshold || 50000
    );

    const { rows } = await pool.query(
      `SELECT r.*,
              d.department_name AS department_name,
              e.name AS requester_name,
              c.category_name AS category_name,
              (COALESCE(r.cost, 0) >= $1) AS is_high_budget,
              $1::numeric AS budget_threshold
       FROM asset_requests r
       LEFT JOIN employees e ON r.employee_id = e.employee_id
       LEFT JOIN departments d ON e.department_id = d.department_id
       LEFT JOIN asset_categories c ON r.category_id = c.category_id
       WHERE r.status = 'Pending_Finance'
       ORDER BY r.request_date DESC, r.request_id DESC`,
      [FINANCE_THRESHOLD]
    );
    res.json(rows);
  } catch (err) {
    console.error('getPendingFinance error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/finance/requests/:id/decision
// action: 'approve' | 'escalate' | 'reject'
exports.decideRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comment, reason, cost } = req.body;

    const thresholdRes = await pool.query(
      `SELECT senior_approval_threshold FROM system_settings ORDER BY id ASC LIMIT 1`
    );
    const FINANCE_THRESHOLD = Number(
      thresholdRes.rows[0]?.senior_approval_threshold || 50000
    );

    const currentRes = await pool.query(
      'SELECT * FROM asset_requests WHERE request_id = $1',
      [id]
    );
    if (!currentRes.rows.length) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const reqRow = currentRes.rows[0];
    if (reqRow.status !== 'Pending_Finance') {
      return res.status(400).json({ error: 'Request is not in Pending_Finance' });
    }

    // Finance can adjust the estimate before deciding
    const finalCost =
      cost !== undefined && cost !== null && String(cost).trim() !== ''
        ? Number(cost)
        : Number(reqRow.cost || 0);

    if (cost !== undefined && cost !== null && String(cost).trim() !== '') {
      await pool.query(
        `UPDATE asset_requests SET cost = $1 WHERE request_id = $2`,
        [finalCost, id]
      );
    }

    const isHighBudget = finalCost > FINANCE_THRESHOLD;

    if (action === 'approve') {
      const newStatus = isHighBudget
        ? 'Pending_Senior_Management'
        : 'Approved_to_Buy';
      const { rows } = await pool.query(
        `UPDATE asset_requests
         SET status = $1,
             rm_comment = $2,
             updated_at = NOW()
         WHERE request_id = $3 RETURNING *`,
        [
          newStatus,
          comment || (isHighBudget
            ? 'Escalated to Senior Management (over threshold)'
            : 'Approved within Finance budget'),
          id,
        ]
      );
      return res.json({
        message: isHighBudget
          ? 'Sent to Senior Management'
          : 'Approved for procurement',
        data: rows[0],
      });
    }

    if (action === 'escalate') {
      const { rows } = await pool.query(
        `UPDATE asset_requests
         SET status = 'Pending_Senior_Management',
             rm_comment = $1,
             updated_at = NOW()
         WHERE request_id = $2 RETURNING *`,
        [comment || 'Escalated for high-budget approval', id]
      );
      return res.json({ message: 'Sent to Senior Management', data: rows[0] });
    }

    if (action === 'reject') {
      const finalReason = (reason || comment || '').trim();
      if (!finalReason) {
        return res.status(400).json({ error: 'Rejection reason is required' });
      }
      const { rows } = await pool.query(
        `UPDATE asset_requests
         SET status = 'Rejected',
             rm_comment = $1,
             updated_at = NOW()
         WHERE request_id = $2 RETURNING *`,
        [finalReason, id]
      );
      return res.json({ message: 'Rejected by Finance Manager', data: rows[0] });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (err) {
    console.error('decideRequest error:', err.message);
    res.status(500).json({ error: err.message });
  }
};