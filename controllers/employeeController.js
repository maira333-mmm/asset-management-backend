const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// @desc    Create a new employee/manager
// @route   POST /api/employees
exports.createEmployee = async (req, res) => {
  try {
    const {
      name,
      contact,
      cnic,
      joining_date,
      designation,
      address,
      emergency_contact,
      email,
      password,
      department_id,
      role_name,
      manager_id,
      asset_admin_id,
    } = req.body;

    if (!name || !email || !password || !department_id || !cnic) {
      return res.status(400).json({
        message: 'Name, email, password, department, and CNIC are required',
      });
    }

    const userExists = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const cnicExists = await pool.query('SELECT 1 FROM employees WHERE cnic = $1', [cnic]);
    if (cnicExists.rows.length > 0) {
      return res.status(400).json({ message: 'Employee with this CNIC already exists' });
    }

    const effectiveRole = role_name || 'Employee';

    let finalManagerId = manager_id;
    if (!finalManagerId && effectiveRole === 'Employee') {
      const managerQuery = await pool.query(
        `
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Manager'
        LIMIT 1
        `,
        [department_id]
      );
      if (managerQuery.rows.length > 0) finalManagerId = managerQuery.rows[0].employee_id;
    }

    let finalAssetAdminId = asset_admin_id;
    if (!finalAssetAdminId && effectiveRole !== 'Asset Admin' && effectiveRole !== 'Super Admin') {
      const aaQuery = await pool.query(
        `
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Asset Admin'
        LIMIT 1
        `,
        [department_id]
      );
      if (aaQuery.rows.length > 0) finalAssetAdminId = aaQuery.rows[0].employee_id;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = await pool.query(
      'INSERT INTO users (email, password_hash, status) VALUES ($1, $2, $3) RETURNING user_id',
      [email, hashedPassword, 'Active']
    );
    const user_id = newUser.rows[0].user_id;

    const roleResult = await pool.query('SELECT role_id FROM roles WHERE role_name = $1', [effectiveRole]);
    if (roleResult.rows.length > 0) {
      await pool.query(
        'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
        [user_id, roleResult.rows[0].role_id]
      );
    }

    const newEmployee = await pool.query(
      `INSERT INTO employees
      (name, contact, cnic, joining_date, designation, address, emergency_contact, department_id, user_id, manager_id, asset_admin_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [
        name,
        contact,
        cnic,
        joining_date,
        designation,
        address || null,
        emergency_contact || null,
        department_id,
        user_id,
        finalManagerId || null,
        finalAssetAdminId || null,
      ]
    );

    res.status(201).json({ message: 'Employee created successfully', data: newEmployee.rows[0] });
  } catch (err) {
    console.error('Error creating employee:', err.message);
    if (err.code === '23505') return res.status(400).json({ error: 'Email or CNIC already exists' });
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Get all employees
// @route   GET /api/employees
exports.getAllEmployees = async (req, res) => {
  try {
    const userRole = String(req.userRole || req.user?.role || '').trim();
    const managerDeptId = req.user?.department_id;

    let query = `
      SELECT e.employee_id, e.name, e.contact, e.department_id, e.user_id,
             e.manager_id, e.asset_admin_id, e.cnic, e.joining_date,
             e.designation, e.address, e.emergency_contact,
             u.email, u.status,
             r.role_name,
             m.name as manager_name,
             m.designation as manager_designation,
             aa.name as asset_admin_name
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.user_id
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      LEFT JOIN employees m ON e.manager_id = m.employee_id
      LEFT JOIN employees aa ON e.asset_admin_id = aa.employee_id
    `;

    const values = [];

    if ((userRole === 'Manager' || userRole === 'Asset Admin') && managerDeptId) {
      query += ` WHERE e.department_id = $1`;
      values.push(managerDeptId);
    }

    query += ` ORDER BY e.name ASC`;

    const allEmployees = await pool.query(query, values);
    res.status(200).json(allEmployees.rows);
  } catch (err) {
    console.error('Error in getAllEmployees:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Update an employee
// @route   PUT /api/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      contact,
      cnic,
      joining_date,
      designation,
      address,
      emergency_contact,
      department_id,
      role_name,
      manager_id,
      asset_admin_id,
    } = req.body;

    let finalAssetAdminId = asset_admin_id;
    if (!finalAssetAdminId && department_id && role_name !== 'Asset Admin' && role_name !== 'Super Admin') {
      const aaQuery = await pool.query(
        `
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Asset Admin' AND e.employee_id <> $2
        LIMIT 1
        `,
        [department_id, id]
      );
      if (aaQuery.rows.length > 0) finalAssetAdminId = aaQuery.rows[0].employee_id;
    }

    const updatedEmployee = await pool.query(
      `UPDATE employees
       SET name = $1, contact = $2, cnic = $3, joining_date = $4, designation = $5, address = $6, emergency_contact = $7, department_id = $8, manager_id = $9, asset_admin_id = $10
       WHERE employee_id = $11 RETURNING *`,
      [
        name,
        contact,
        cnic,
        joining_date,
        designation,
        address,
        emergency_contact,
        department_id,
        manager_id || null,
        finalAssetAdminId || null,
        id,
      ]
    );

    if (updatedEmployee.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    if (role_name) {
      const empUserId = updatedEmployee.rows[0].user_id;
      const roleResult = await pool.query('SELECT role_id FROM roles WHERE role_name = $1', [role_name]);
      if (roleResult.rows.length > 0) {
        await pool.query('DELETE FROM user_roles WHERE user_id = $1', [empUserId]);
        await pool.query(
          'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
          [empUserId, roleResult.rows[0].role_id]
        );
      }
    }

    res.status(200).json({ message: 'Employee updated successfully', data: updatedEmployee.rows[0] });
  } catch (err) {
    console.error('Error updating employee:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Update employee status (Active/Suspended)
// @route   PUT /api/employees/:id/status
exports.updateEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const emp = await pool.query('SELECT user_id FROM employees WHERE employee_id = $1', [id]);
    if (emp.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    await pool.query('UPDATE users SET status = $1 WHERE user_id = $2', [status, emp.rows[0].user_id]);
    res.status(200).json({ message: `Employee ${status} successfully` });
  } catch (err) {
    console.error('Error updating status:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Delete an employee
// @route   DELETE /api/employees/:id
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const emp = await pool.query('SELECT user_id FROM employees WHERE employee_id = $1', [id]);
    if (emp.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const userId = emp.rows[0].user_id;
    await pool.query('DELETE FROM user_roles WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM employees WHERE employee_id = $1', [id]);
    await pool.query('DELETE FROM users WHERE user_id = $1', [userId]);

    res.status(200).json({ message: 'Employee deleted' });
  } catch (err) {
    console.error('Error deleting employee:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};