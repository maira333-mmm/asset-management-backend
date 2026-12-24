const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User Authentication APIs
 */

router.post(
  '/signup',
  [
    body('email').isEmail().withMessage('Please provide a valid email address').normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
      .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
      .matches(/[0-9]/).withMessage('Password must contain at least one number')
      .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password must contain at least one special character'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const email = String(req.body.email).trim().toLowerCase();
      const { password } = req.body;

      const userExists = await pool.query(
        'SELECT user_id FROM users WHERE LOWER(email) = $1',
        [email]
      );
      if (userExists.rows.length > 0) {
        return res.status(400).json({ message: 'User with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await pool.query(
        'INSERT INTO users (email, password_hash, status) VALUES ($1, $2, $3) RETURNING user_id, email, status',
        [email, hashedPassword, 'Active']
      );

      return res.status(201).json({
        message: 'User registered successfully',
        user: newUser.rows[0],
      });
    } catch (err) {
      console.error('Signup error:', err);
      if (err.code === '23505') {
        return res.status(400).json({ message: 'User with this email already exists' });
      }
      return res.status(500).json({ error: 'Server Error' });
    }
  }
);

router.post('/login', async (req, res) => {
  try {
    const email = req.body.email ? String(req.body.email).trim().toLowerCase() : '';
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (!process.env.JWT_SECRET) {
      console.error('Missing JWT_SECRET environment variable');
      return res.status(500).json({ error: 'Server configuration error: JWT_SECRET is missing' });
    }

    const userRes = await pool.query('SELECT * FROM users WHERE LOWER(email) = $1', [email]);
    if (userRes.rows.length === 0) {
      return res.status(400).json({ message: 'No account found with this email' });
    }

    const userRow = userRes.rows[0];

    const validPassword = await bcrypt.compare(password, userRow.password_hash);
    if (!validPassword) {
      return res.status(400).json({ message: 'Incorrect password. Please try again.' });
    }

    if (userRow.status === 'Suspended') {
      return res.status(403).json({ message: 'Your account has been suspended. Contact Admin.' });
    }

    const roleQuery = await pool.query(
      `SELECT r.role_name
       FROM user_roles ur
       JOIN roles r ON ur.role_id = r.role_id
       WHERE ur.user_id = $1`,
      [userRow.user_id]
    );
    const userRole = roleQuery.rows.length > 0 ? roleQuery.rows[0].role_name : 'Employee';

    // Fetch employee hierarchy fields (now using asset_admin_id)
    const empQuery = await pool.query(
      `SELECT employee_id, department_id, manager_id, asset_admin_id
       FROM employees
       WHERE user_id = $1`,
      [userRow.user_id]
    );
    const empDetails = empQuery.rows.length > 0 ? empQuery.rows[0] : {};

    const token = jwt.sign(
      {
        user_id: userRow.user_id,
        email: userRow.email,
        role: userRole,
        employee_id: empDetails.employee_id || null,
        department_id: empDetails.department_id || null,
        manager_id: empDetails.manager_id || null,
        asset_admin_id: empDetails.asset_admin_id || null,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: 'Logged in successfully',
      token,
      role: userRole,
      employee_id: empDetails.employee_id || null,
      department_id: empDetails.department_id || null,
      manager_id: empDetails.manager_id || null,
      asset_admin_id: empDetails.asset_admin_id || null,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server Error' });
  }
});

module.exports = router;