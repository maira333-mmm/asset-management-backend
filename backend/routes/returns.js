const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * POST /api/returns
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { asset_id, condition, reason } = req.body;
    const employee_id = req.user.employee_id;

    const newReturn = await pool.query(
      `INSERT INTO asset_returns (asset_id, employee_id, condition, reason, return_date, status)
       VALUES ($1, $2, $3, $4, CURRENT_DATE, 'Pending') RETURNING *`,
      [asset_id, employee_id, condition, reason]
    );
    res.status(201).json({ message: 'Return request sent', data: newReturn.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/returns/pending
 * Asset Admin sees only own department; Super Admin sees all.
 */
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const { role, employee_id } = req.user;
    if (role !== 'Asset Admin' && role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Asset Admin can view pending returns.' });
    }

    let query = `
      SELECT ar.*, e.name as employee_name, a.asset_tag, c.category_name
      FROM asset_returns ar
      JOIN employees e ON ar.employee_id = e.employee_id
      JOIN assets a ON ar.asset_id = a.asset_id
      JOIN asset_categories c ON a.category_id = c.category_id
      WHERE ar.status = 'Pending'
    `;
    const params = [];

    if (role === 'Asset Admin') {
      query += ` AND e.department_id = (SELECT department_id FROM employees WHERE employee_id = $1)`;
      params.push(employee_id);
    }

    query += ` ORDER BY ar.return_date DESC`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/returns/team
 */
router.get('/team', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';
    if (role === 'Manager') {
      query = `
        SELECT ar.*, e.name as employee_name, a.asset_tag, c.category_name
        FROM asset_returns ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN assets a ON ar.asset_id = a.asset_id
        JOIN asset_categories c ON a.category_id = c.category_id
        WHERE e.manager_id = $1
        ORDER BY ar.return_date DESC`;
    } else if (role === 'Asset Admin') {
      query = `
        SELECT ar.*, e.name as employee_name, a.asset_tag, c.category_name
        FROM asset_returns ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN assets a ON ar.asset_id = a.asset_id
        JOIN asset_categories c ON a.category_id = c.category_id
        WHERE e.asset_admin_id = $1 OR e.department_id = (SELECT department_id FROM employees WHERE employee_id = $1)
        ORDER BY ar.return_date DESC`;
    } else {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/returns/:id/status
 */
router.put('/:id/status', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { status, manager_comment, manager_action, fine_amount } = req.body;
    const return_id = req.params.id;
    const { role, employee_id: actor_id } = req.user;

    if (role !== 'Asset Admin' && role !== 'Super Admin') {
      client.release();
      return res.status(403).json({ error: 'Only Asset Admin can process returns.' });
    }

    await client.query('BEGIN');

    const retRes = await client.query(
      `SELECT * FROM asset_returns WHERE return_id = $1 FOR UPDATE`,
      [return_id]
    );
    if (retRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Return not found' });
    }
    const ret = retRes.rows[0];

    let newStatus = status;
    if (status === 'Approved') newStatus = 'Completed';

    let newAssetStatus = 'Available';
    const action = String(manager_action || '').trim().toLowerCase();
    if (action === 'repair' || action === 'under maintenance') newAssetStatus = 'Repair';
    else if (action === 'retired') newAssetStatus = 'Retired';

    await client.query(
      `UPDATE asset_returns
       SET status = $1, rm_comment = $2, manager_action = $3, fine_amount = $4, is_read = FALSE
       WHERE return_id = $5`,
      [newStatus, manager_comment || null, manager_action || null, fine_amount || 0, return_id]
    );

    await client.query(`UPDATE assets SET status = $1 WHERE asset_id = $2`, [newAssetStatus, ret.asset_id]);
    await client.query(
      `DELETE FROM asset_assignments WHERE asset_id = $1 AND employee_id = $2 AND returned_on IS NULL`,
      [ret.asset_id, ret.employee_id]
    );

    if (Number(fine_amount) > 0) {
      await client.query(
        `UPDATE asset_returns SET fine_applied_by = $1 WHERE return_id = $2`,
        [actor_id, return_id]
      );
      await client.query(
        `UPDATE asset_returns SET status = 'Approved_By_RM' WHERE return_id = $1`,
        [return_id]
      );
    }

    await client.query('COMMIT');
    res.json({ message: `Return processed (${newStatus})` });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

/**
 * PUT /api/returns/:id/pay-fine
 */
router.put('/:id/pay-fine', authMiddleware, async (req, res) => {
  try {
    const return_id = req.params.id;
    await pool.query(
      `UPDATE asset_returns
       SET fine_paid = TRUE, status = 'Completed',
           manager_comment = COALESCE(manager_comment, '') || ' | Fine Paid'
       WHERE return_id = $1`,
      [return_id]
    );
    res.json({ message: 'Fine paid successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/returns/my-returns
 */
router.get('/my-returns', authMiddleware, async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT ar.*, a.asset_tag, c.category_name
       FROM asset_returns ar
       JOIN assets a ON ar.asset_id = a.asset_id
       JOIN asset_categories c ON a.category_id = c.category_id
       WHERE ar.employee_id = $1
       ORDER BY ar.return_date DESC`,
      [employee_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/returns/mark-as-read
 */
router.put('/mark-as-read', authMiddleware, async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    await pool.query(
      `UPDATE asset_returns SET is_read = TRUE WHERE employee_id = $1 AND status = 'Rejected'`,
      [employee_id]
    );
    res.json({ message: 'Returns marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;