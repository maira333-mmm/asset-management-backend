const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { employee_id, employee_name, amount, reason } = req.body;
    const issuedBy = req.user.employee_id;

    if ((!employee_id && !employee_name) || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Employee and a valid fine amount are required.' });
    }

    let targetEmployeeId = employee_id;
    if (!targetEmployeeId && employee_name) {
      const empRes = await pool.query(
        `SELECT employee_id FROM employees WHERE LOWER(TRIM(name)) = LOWER(TRIM($1)) LIMIT 1`,
        [employee_name]
      );
      if (empRes.rows.length === 0) {
        return res.status(404).json({ error: 'Employee not found.' });
      }
      targetEmployeeId = empRes.rows[0].employee_id;
    }

    const inserted = await pool.query(
      `INSERT INTO fines (employee_id, issued_by, amount, reason, is_read, created_at)
       VALUES ($1, $2, $3, $4, FALSE, NOW())
       RETURNING *`,
      [targetEmployeeId, issuedBy, Number(amount), reason || '-']
    );

    res.status(201).json({ message: 'Fine issued successfully', data: inserted.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const currentEmpId = req.user.employee_id;
    const result = await pool.query(
      `SELECT f.*,
              emp.name AS employee_name,
              emp.manager_id AS employee_manager_id,
              emp.department_id AS employee_department_id,
              dept.department_name AS employee_department_name,
              mgr.name AS issued_by_name
       FROM fines f
       JOIN employees emp ON f.employee_id = emp.employee_id
       LEFT JOIN departments dept ON emp.department_id = dept.department_id
       LEFT JOIN employees mgr ON f.issued_by = mgr.employee_id
       WHERE f.employee_id = $1
          OR f.issued_by = $1
          OR emp.manager_id = $1
       ORDER BY f.created_at DESC`,
      [currentEmpId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const currentEmpId = req.user.employee_id;
    await pool.query(
      `UPDATE fines f
       SET is_read = TRUE
       FROM employees emp
       WHERE f.fine_id = $1
         AND f.employee_id = emp.employee_id
         AND (f.employee_id = $2 OR f.issued_by = $2 OR emp.manager_id = $2)`,
      [id, currentEmpId]
    );
    res.json({ message: 'Fine marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;