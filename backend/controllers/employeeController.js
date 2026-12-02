const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// @desc    Create a new employee/manager
// @route   POST /api/employees
exports.createEmployee = async (req, res) => {
  try {
    const { 
      name, contact, cnic, joining_date, designation, address, emergency_contact,
      email, password, department_id, role_name, manager_id, reporting_manager_id
    } = req.body;

    if (!name || !email || !password || !department_id || !cnic) {
      return res.status(400).json({ message: "Name, email, password, department, and CNIC are required" });
    }

    const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    const cnicExists = await pool.query('SELECT * FROM employees WHERE cnic = $1', [cnic]);
    if (cnicExists.rows.length > 0) {
      return res.status(400).json({ message: "Employee with this CNIC already exists" });
    }

    const effectiveRole = role_name || 'Employee';

    // Logic 1: Agar manager_id nahi diya aur role Employee hai, toh department ka Manager auto-assign karein
    let finalManagerId = manager_id;
    if (!finalManagerId && effectiveRole === 'Employee') {
      const managerQuery = await pool.query(`
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Manager'
        LIMIT 1
      `, [department_id]);
      if (managerQuery.rows.length > 0) finalManagerId = managerQuery.rows[0].employee_id;
    }

    // Logic 2: Agar reporting_manager_id nahi diya, toh department ka Reporting Manager auto-assign karein
    let finalReportingManagerId = reporting_manager_id;
    if (!finalReportingManagerId && effectiveRole !== 'Reporting Manager' && effectiveRole !== 'Admin') {
      const rmQuery = await pool.query(`
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Reporting Manager'
        LIMIT 1
      `, [department_id]);
      if (rmQuery.rows.length > 0) finalReportingManagerId = rmQuery.rows[0].employee_id;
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
      (name, contact, cnic, joining_date, designation, address, emergency_contact, department_id, user_id, manager_id, reporting_manager_id) 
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
        finalReportingManagerId || null
      ]
    );

    res.status(201).json({ message: "Employee created successfully", data: newEmployee.rows[0] });

  } catch (err) {
    console.error("Error creating employee:", err.message);
    if (err.code === '23505') return res.status(400).json({ error: "Email or CNIC already exists" });
    res.status(500).json({ error: "Server Error", details: err.message });
  }
};

// @desc    Get all employees
// @route   GET /api/employees
exports.getAllEmployees = async (req, res) => {
  try {
    const userRole = req.user.role;
    const managerDeptId = req.user.department_id; 

    let query = `
      SELECT e.employee_id, e.name, e.contact, e.department_id, e.user_id, 
             e.manager_id, e.reporting_manager_id, e.cnic, e.joining_date, 
             e.designation, e.address, e.emergency_contact,
             u.email, u.status, 
             r.role_name, 
             m.name as manager_name, 
             m.designation as manager_designation,
             rm.name as reporting_manager_name
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.user_id
      LEFT JOIN user_roles ur ON u.user_id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.role_id
      LEFT JOIN employees m ON e.manager_id = m.employee_id
      LEFT JOIN employees rm ON e.reporting_manager_id = rm.employee_id
    `;
    
    let values = [];

    // Manager aur Reporting Manager sirf apne department ke employees dekhein
    if ((userRole === 'Manager' || userRole === 'Reporting Manager') && managerDeptId) {
      query += ` WHERE e.department_id = $1`;
      values.push(managerDeptId);
    }

    query += ` ORDER BY e.name ASC`;
    
    const allEmployees = await pool.query(query, values);
    res.status(200).json(allEmployees.rows);
  } catch (err) {
    console.error("Error in getAllEmployees:", err.message);
    res.status(500).json({ error: "Server Error", details: err.message });
  }
};

// @desc    Update an employee
// @route   PUT /api/employees/:id
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, contact, cnic, joining_date, designation, address,
      emergency_contact, department_id, role_name, manager_id, reporting_manager_id
    } = req.body;

    // Agar reporting_manager_id blank bheja gaya hai aur role RM/Admin nahi hai, toh department ke RM se auto-fill karein
    let finalReportingManagerId = reporting_manager_id;
    if (!finalReportingManagerId && department_id && role_name !== 'Reporting Manager' && role_name !== 'Admin') {
      const rmQuery = await pool.query(`
        SELECT e.employee_id FROM employees e
        JOIN user_roles ur ON e.user_id = ur.user_id
        JOIN roles r ON ur.role_id = r.role_id
        WHERE e.department_id = $1 AND r.role_name = 'Reporting Manager' AND e.employee_id <> $2
        LIMIT 1
      `, [department_id, id]);
      if (rmQuery.rows.length > 0) finalReportingManagerId = rmQuery.rows[0].employee_id;
    }

    const updatedEmployee = await pool.query(
      `UPDATE employees 
       SET name = $1, contact = $2, cnic = $3, joining_date = $4, designation = $5, address = $6, emergency_contact = $7, department_id = $8, manager_id = $9, reporting_manager_id = $10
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
        finalReportingManagerId || null,
        id
      ]
    );

    if (updatedEmployee.rows.length === 0) {
      return res.status(404).json({ error: "Employee not found" });
    }

    if (role_name) {
      const empUserId = updatedEmployee.rows[0].user_id;
      const roleResult = await pool.query('SELECT role_id FROM roles WHERE role_name = $1', [role_name]);
      if (roleResult.rows.length > 0) {
        await pool.query('DELETE FROM user_roles WHERE user_id = $1', [empUserId]);
        await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [empUserId, roleResult.rows[0].role_id]);
      }
    }

    res.status(200).json({ message: "Employee updated successfully", data: updatedEmployee.rows[0] });
  } catch (err) {
    console.error("Error updating employee:", err.message);
    res.status(500).json({ error: "Server Error", details: err.message });
  }
};

// @desc    Update employee status (Active/Suspended)
// @route   PUT /api/employees/:id/status
exports.updateEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const emp = await pool.query('SELECT user_id FROM employees WHERE employee_id = $1', [id]);
    if (emp.rows.length === 0) return res.status(404).json({ error: "Employee not found" });
    
    await pool.query('UPDATE users SET status = $1 WHERE user_id = $2', [status, emp.rows[0].user_id]);
    res.status(200).json({ message: `Employee ${status} successfully` });
  } catch (err) { 
    console.error("Error updating status:", err.message);
    res.status(500).json({ error: "Server Error", details: err.message }); 
  }
};

// @desc    Delete an employee
// @route   DELETE /api/employees/:id
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const emp = await pool.query('SELECT user_id FROM employees WHERE employee_id = $1', [id]);
    if (emp.rows.length === 0) return res.status(404).json({ error: "Employee not found" });

    await pool.query('DELETE FROM employees WHERE employee_id = $1', [id]);
    await pool.query('DELETE FROM user_roles WHERE user_id = $1', [emp.rows[0].user_id]);
    await pool.query('DELETE FROM users WHERE user_id = $1', [emp.rows[0].user_id]);
    
    res.status(200).json({ message: "Employee deleted" });
  } catch (err) { 
    console.error("Error deleting employee:", err.message);
    res.status(500).json({ error: "Server Error", details: err.message }); 
  }
};