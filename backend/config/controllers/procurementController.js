const pool = require('../config/db');

// GET /api/procurement/requests
exports.getQueue = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT r.*,
              d.department_name AS department_name,
              e.name AS requester_name,
              c.category_name AS category_name
       FROM asset_requests r
       LEFT JOIN employees e ON r.employee_id = e.employee_id
       LEFT JOIN departments d ON e.department_id = d.department_id
       LEFT JOIN asset_categories c ON r.category_id = c.category_id
       WHERE r.status IN ('Pending_Procurement', 'Approved_to_Buy', 'Ordered')
       ORDER BY r.request_date DESC, r.request_id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('getQueue error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/procurement/requests/:id/submit-estimate
// Moves Pending_Procurement -> Pending_Finance
exports.submitEstimate = async (req, res) => {
  try {
    const { id } = req.params;
    const { estimated_amount, vendor_id, procurement_notes, cost } = req.body;
    const amount = Number(cost ?? estimated_amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid estimated_amount is required' });
    }

    const { rows } = await pool.query(
      `UPDATE asset_requests
       SET cost = $1,
           vendor_id = COALESCE($2, vendor_id),
           rm_comment = $3,
           status = 'Pending_Finance',
           updated_at = NOW()
       WHERE request_id = $4 AND status = 'Pending_Procurement'
       RETURNING *`,
      [amount, vendor_id || null, procurement_notes || null, id]
    );

    if (!rows.length) {
      return res.status(404).json({
        error: 'Request not found or not in Pending_Procurement',
      });
    }
    res.json({ message: 'Estimate sent to Finance', data: rows[0] });
  } catch (err) {
    console.error('submitEstimate error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

// POST /api/procurement/requests/:id/place-order
// Moves Approved_to_Buy -> Ordered
exports.placeOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { vendor_id, order_reference, comment } = req.body;

    const { rows } = await pool.query(
      `UPDATE asset_requests
       SET vendor_id = COALESCE($1, vendor_id),
           rm_comment = COALESCE($2, rm_comment),
           status = 'Ordered',
           updated_at = NOW()
       WHERE request_id = $3 AND status = 'Approved_to_Buy'
       RETURNING *`,
      [
        vendor_id || null,
        order_reference ? `PO: ${order_reference}` : comment || null,
        id,
      ]
    );

    if (!rows.length) {
      return res.status(404).json({
        error: 'Request not found or not Approved_to_Buy',
      });
    }
    res.json({ message: 'Order placed', data: rows[0] });
  } catch (err) {
    console.error('placeOrder error:', err.message);
    res.status(500).json({ error: err.message });
  }
};