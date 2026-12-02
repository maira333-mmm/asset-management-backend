const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// ============================================================
// 1. GET: Available assets (role-based, dept_id UUID use)
// ============================================================
router.get('/available', authMiddleware, async (req, res) => {
  try {
    const { role, employee_id } = req.user;

    let query = '';
    let params = [];

    if (role === 'Admin') {
      query = `
        SELECT a.asset_id, a.asset_tag, a.serial_number, a.category_id,
               a.status, a.dept_id, c.category_name
        FROM assets a
        LEFT JOIN asset_categories c ON a.category_id = c.category_id
        WHERE a.status = 'Available'
        ORDER BY a.asset_tag
      `;
    } else if (role === 'Manager' || role === 'Reporting Manager') {
      const empRes = await pool.query(
        `SELECT department_id FROM employees WHERE employee_id = $1`,
        [employee_id]
      );
      const deptId = empRes.rows[0]?.department_id;

      if (deptId) {
        query = `
          SELECT a.asset_id, a.asset_tag, a.serial_number, a.category_id,
                 a.status, a.dept_id, c.category_name
          FROM assets a
          LEFT JOIN asset_categories c ON a.category_id = c.category_id
          WHERE a.status = 'Available' AND a.dept_id = $1
          ORDER BY a.asset_tag
        `;
        params = [deptId];
      } else {
        query = `
          SELECT a.asset_id, a.asset_tag, a.serial_number, a.category_id,
                 a.status, a.dept_id, c.category_name
          FROM assets a
          LEFT JOIN asset_categories c ON a.category_id = c.category_id
          WHERE a.status = 'Available'
          ORDER BY a.asset_tag
        `;
      }
    } else {
      query = `
        SELECT a.asset_id, a.asset_tag, a.serial_number, a.category_id,
               a.status, a.dept_id, c.category_name
        FROM assets a
        LEFT JOIN asset_categories c ON a.category_id = c.category_id
        WHERE a.status = 'Available'
        ORDER BY a.asset_tag
      `;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 2. GET: Available assets for department (legacy)
// ============================================================
router.get('/available-assets', authMiddleware, async (req, res) => {
  try {
    const dept_id = req.user.department_id; 
    const result = await pool.query(
      `SELECT * FROM assets WHERE status = 'Available' AND dept_id = $1`, 
      [dept_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 3. GET: My Team
// ============================================================
router.get('/my-team', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';
    
    if (role === 'Manager') {
      query = `SELECT employee_id, name, designation, department_id 
               FROM employees WHERE manager_id = $1`;
    } else if (role === 'Reporting Manager') {
      query = `SELECT employee_id, name, designation, department_id 
               FROM employees 
               WHERE reporting_manager_id = $1 OR manager_id = $1`;
    } else {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 4. POST: Assign asset
// ============================================================
router.post('/assign', authMiddleware, async (req, res) => {
  try {
    const { asset_id, employee_id } = req.body;
    const assigned_by = req.user.employee_id;
    const role = req.user.role;

    const assetCheck = await pool.query(
      `SELECT status, dept_id FROM assets WHERE asset_id = $1`,
      [asset_id]
    );
    if (assetCheck.rows.length === 0) {
      return res.status(404).json({ error: "Asset not found" });
    }
    if (assetCheck.rows[0].status !== 'Available') {
      return res.status(400).json({ error: "Asset is not available" });
    }

    if (role === 'Reporting Manager') {
      const empRes = await pool.query(
        `SELECT department_id FROM employees WHERE employee_id = $1`,
        [assigned_by]
      );
      const rmDept = empRes.rows[0]?.department_id;
      const assetDept = assetCheck.rows[0].dept_id;

      if (rmDept && assetDept && assetDept !== rmDept) {
        return res.status(403).json({ 
          error: "You can only assign assets from your department." 
        });
      }
    }

    await pool.query(
      `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on) 
       VALUES ($1, $2, $3, CURRENT_DATE)`,
      [asset_id, employee_id, assigned_by]
    );
    await pool.query(`UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`, [asset_id]);

    res.status(201).json({ message: "Asset assigned successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 5. GET: My Assets (Employee)
// ============================================================
router.get('/my-assets', authMiddleware, async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT aa.*, a.asset_tag, a.serial_number, c.category_name
       FROM asset_assignments aa
       JOIN assets a ON aa.asset_id = a.asset_id
       LEFT JOIN asset_categories c ON a.category_id = c.category_id
       WHERE aa.employee_id = $1 AND aa.returned_on IS NULL`,
      [employee_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 6. GET: My Assignments
// ============================================================
router.get('/my-assignments', authMiddleware, async (req, res) => {
  try {
    const manager_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT aa.*, e.name as employee_name, a.asset_tag, a.serial_number, c.category_name
       FROM asset_assignments aa
       JOIN employees e ON aa.employee_id = e.employee_id
       JOIN assets a ON aa.asset_id = a.asset_id
       LEFT JOIN asset_categories c ON a.category_id = c.category_id
       WHERE aa.assigned_by = $1 AND aa.returned_on IS NULL
       ORDER BY aa.assigned_on DESC`,
      [manager_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// 7. GET: All department assignments (RM view)
// ============================================================
router.get('/department-assignments', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    if (role !== 'Reporting Manager') {
      return res.status(403).json({ error: "Only RM can view department assignments" });
    }

    const empRes = await pool.query(
      `SELECT department_id FROM employees WHERE employee_id = $1`,
      [employee_id]
    );
    const deptId = empRes.rows[0]?.department_id;
    if (!deptId) return res.status(400).json({ error: "Department not set" });

    const result = await pool.query(
      `SELECT aa.*, e.name as employee_name, a.asset_tag, c.category_name
       FROM asset_assignments aa
       JOIN employees e ON aa.employee_id = e.employee_id
       JOIN assets a ON aa.asset_id = a.asset_id
       LEFT JOIN asset_categories c ON a.category_id = c.category_id
       WHERE e.department_id = $1 AND aa.returned_on IS NULL
       ORDER BY aa.assigned_on DESC`,
      [deptId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;