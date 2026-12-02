const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// ============================================================
// 1. POST: Employee creates return request
// ============================================================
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

// ============================================================
// 2. GET: Pending returns (role-based)
// ============================================================
router.get('/pending', authMiddleware, async (req, res) => {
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
        WHERE e.manager_id = $1 AND ar.status = 'Pending'
        ORDER BY ar.return_date DESC
      `;
    } else if (role === 'Reporting Manager') {
      query = `
        SELECT ar.*, e.name as employee_name, a.asset_tag, c.category_name
        FROM asset_returns ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN assets a ON ar.asset_id = a.asset_id
        JOIN asset_categories c ON a.category_id = c.category_id
        WHERE e.reporting_manager_id = $1 AND ar.status = 'Approved_By_Manager'
        ORDER BY ar.return_date DESC
      `;
    } else {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 2b. GET: Team returns & fines (Manager & Reporting Manager)
// ============================================================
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
        ORDER BY ar.return_date DESC
      `;
    } else if (role === 'Reporting Manager') {
      query = `
        SELECT ar.*, e.name as employee_name, a.asset_tag, c.category_name
        FROM asset_returns ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN assets a ON ar.asset_id = a.asset_id
        JOIN asset_categories c ON a.category_id = c.category_id
        WHERE e.reporting_manager_id = $1
        ORDER BY ar.return_date DESC
      `;
    } else {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 3. PUT: Status update (Manager & RM)
// ============================================================
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, manager_comment, manager_action, fine_amount } = req.body;
    const return_id = req.params.id;
    const role = req.user.role;
    const actor_id = req.user.employee_id;

    let newStatus = status;

    if (role === 'Manager' && status === 'Approved') {
      newStatus = 'Approved_By_Manager';
    } else if (role === 'Reporting Manager' && status === 'Approved') {
      newStatus = 'Approved_By_RM';
    }

    let updateQuery, queryParams;

    if (role === 'Reporting Manager') {
      updateQuery = `
        UPDATE asset_returns
        SET status = $1, rm_comment = $2, manager_action = $3, fine_amount = $4, is_read = FALSE
        WHERE return_id = $5
      `;
      queryParams = [newStatus, manager_comment || null, manager_action || null, fine_amount || 0, return_id];
    } else {
      updateQuery = `
        UPDATE asset_returns
        SET status = $1, manager_comment = $2, manager_action = $3, fine_amount = $4, is_read = FALSE
        WHERE return_id = $5
      `;
      queryParams = [newStatus, manager_comment || null, manager_action || null, fine_amount || 0, return_id];
    }

    await pool.query(updateQuery, queryParams);

    if (newStatus === 'Approved_By_RM') {
      const returnData = await pool.query(
        `SELECT asset_id, employee_id FROM asset_returns WHERE return_id = $1`,
        [return_id]
      );
      const { asset_id, employee_id } = returnData.rows[0];

      let newAssetStatus = 'Available';
      if (manager_action === 'Under Maintenance') newAssetStatus = 'Under Maintenance';
      if (manager_action === 'Retired') newAssetStatus = 'Retired';

      await pool.query(`UPDATE assets SET status = $1 WHERE asset_id = $2`, [newAssetStatus, asset_id]);
      await pool.query(
        `DELETE FROM asset_assignments WHERE asset_id = $1 AND employee_id = $2`,
        [asset_id, employee_id]
      );

      if (fine_amount > 0) {
        await pool.query(
          `UPDATE asset_returns SET fine_applied_by = $1 WHERE return_id = $2`,
          [actor_id, return_id]
        );
      }
    }

    res.json({ message: `Return updated to ${newStatus}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 4. PUT: Pay fine
// ============================================================
router.put('/:id/pay-fine', authMiddleware, async (req, res) => {
  try {
    const return_id = req.params.id;
    await pool.query(
      `UPDATE asset_returns SET fine_paid = TRUE, status = 'Completed',
       manager_comment = COALESCE(manager_comment, '') || ' | Fine Paid'
       WHERE return_id = $1`,
      [return_id]
    );
    res.json({ message: 'Fine paid successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 5. GET: My returns (Employee)
// ============================================================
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

// ============================================================
// 6. PUT: Mark returns as read
// ============================================================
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