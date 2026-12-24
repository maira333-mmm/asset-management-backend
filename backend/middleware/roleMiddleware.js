const pool = require('../config/db');

const checkRole = (requiredRole) => {
  const allowed = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  return async (req, res, next) => {
    try {
      const userId = req.user && req.user.user_id;
      if (!userId) {
        return res.status(401).json({ message: 'Access Denied: No user in token' });
      }

      const result = await pool.query(
        `SELECT r.role_name
         FROM users u
         JOIN user_roles ur ON u.user_id = ur.user_id
         JOIN roles r ON ur.role_id = r.role_id
         WHERE u.user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(403).json({ message: 'Access Denied: No role assigned to this user' });
      }

      const userRole = result.rows[0].role_name;

      if (!allowed.includes(userRole)) {
        return res.status(403).json({
          message: `Access Denied: Requires ${allowed.join(' or ')} role`,
        });
      }

      req.userRole = userRole;
      next();
    } catch (err) {
      console.error('Role Middleware Error:', err.message);
      res.status(500).json({ error: 'Server Error in Role Verification' });
    }
  };
};

module.exports = checkRole;