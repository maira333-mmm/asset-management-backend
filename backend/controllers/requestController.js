const pool = require('../config/db');

// ============================================
// 1. POST: Create a request (Employee or Manager)
// ============================================
exports.createRequest = async (req, res) => {
  try {
    const { category_id, reason } = req.body;
    const employee_id = req.user.employee_id;

    // Rule: Employee cannot request an asset they ALREADY HAVE
    const hasAsset = await pool.query(
      `SELECT a.asset_id FROM asset_assignments aa
       JOIN assets a ON aa.asset_id = a.asset_id
       WHERE aa.employee_id = $1 AND a.category_id = $2 AND aa.returned_on IS NULL`,
      [employee_id, category_id]
    );
    if (hasAsset.rows.length > 0) {
      return res.status(400).json({ error: "You already have this asset assigned to you." });
    }

    // Rule: Block duplicate active requests (Pending / Approved_By_Manager / Approved_By_RM)
    const existingRequest = await pool.query(
      `SELECT * FROM asset_requests
       WHERE employee_id = $1 AND category_id = $2
       AND status IN ('Pending', 'Approved_By_Manager', 'Approved_By_RM')`,
      [employee_id, category_id]
    );
    if (existingRequest.rows.length > 0) {
      return res.status(400).json({ error: "You already have an active request for this category." });
    }

    const newRequest = await pool.query(
      `INSERT INTO asset_requests (employee_id, category_id, reason, request_date, status)
       VALUES ($1, $2, $3, CURRENT_DATE, 'Pending') RETURNING *`,
      [employee_id, category_id, reason]
    );

    res.status(201).json({ message: "Request sent successfully", data: newRequest.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 2. GET: Pending requests (Role-based)
// ============================================
exports.getPendingRequests = async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';

    if (role === 'Manager') {
      // Manager sees requests from direct reports (Pending only)
      query = `
        SELECT ar.*, e.name as requester_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.manager_id = $1 AND ar.status = 'Pending'
        ORDER BY ar.request_date DESC
      `;
    } else if (role === 'Reporting Manager') {
      // RM sees requests from Managers (Approved_By_Manager) in SAME department
      query = `
        SELECT ar.*, e.name as requester_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.department_id = $1 AND ar.status = 'Approved_By_Manager'
        ORDER BY ar.request_date DESC
      `;
    } else {
      return res.status(403).json({ error: "Unauthorized role" });
    }

    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 3. GET: Manager request history
// ============================================
exports.getManagerRequestHistory = async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';

    if (role === 'Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.manager_id = $1 AND ar.status NOT IN ('Pending', 'Approved_By_Manager')
        ORDER BY ar.request_date DESC
      `;
    } else if (role === 'Reporting Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.department_id = $1 AND ar.status IN ('Approved_By_RM', 'Rejected')
        ORDER BY ar.request_date DESC
      `;
    } else {
      return res.status(403).json({ error: "Unauthorized role" });
    }

    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 4. PUT: Update request status (Manager & RM)
// ============================================
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status, manager_comment, asset_id } = req.body;
    const request_id = req.params.id;
    const role = req.user.role;
    const manager_id = req.user.employee_id;

    let newStatus = status;

    if (role === 'Manager' && status === 'Approved') {
      newStatus = 'Approved_By_Manager';
    } else if (role === 'Reporting Manager' && status === 'Approved') {
      newStatus = 'Approved_By_RM';
    } else if (status === 'Rejected') {
      newStatus = 'Rejected';
    }

    const result = await pool.query(
      `UPDATE asset_requests SET status = $1, manager_comment = $2, is_read = FALSE
       WHERE request_id = $3 RETURNING *`,
      [newStatus, manager_comment || null, request_id]
    );

    // If RM approves AND selected an asset → auto-assign
    if (newStatus === 'Approved_By_RM' && asset_id) {
      const assetCheck = await pool.query(`SELECT status FROM assets WHERE asset_id = $1`, [asset_id]);
      if (assetCheck.rows.length === 0) return res.status(404).json({ error: "Asset not found" });
      if (assetCheck.rows[0].status !== 'Available') {
        return res.status(400).json({ error: "Asset is already assigned!" });
      }

      const reqData = result.rows[0];

      // Rule: Same asset cannot be assigned twice to same person
      const alreadyAssigned = await pool.query(
        `SELECT * FROM asset_assignments
         WHERE asset_id = $1 AND employee_id = $2 AND returned_on IS NULL`,
        [asset_id, reqData.employee_id]
      );
      if (alreadyAssigned.rows.length > 0) {
        return res.status(400).json({ error: "This asset is already assigned to this employee." });
      }

      await pool.query(
        `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on)
         VALUES ($1, $2, $3, CURRENT_DATE)`,
        [asset_id, reqData.employee_id, manager_id]
      );
      await pool.query(`UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`, [asset_id]);
    }

    res.json({ message: `Request updated to ${newStatus}`, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 5. GET: Sidebar counts (glowing badges)
// ============================================
exports.getSidebarCounts = async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let requestCount = 0;
    let returnCount = 0;

    if (role === 'Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.manager_id = $1 AND ar.status = 'Pending'`,
        [employee_id]
      );
      const retRes = await pool.query(
        `SELECT COUNT(*) FROM asset_returns ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.manager_id = $1 AND ar.status = 'Pending'`,
        [employee_id]
      );
      requestCount = parseInt(reqRes.rows[0].count);
      returnCount = parseInt(retRes.rows[0].count);
    } else if (role === 'Reporting Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.department_id = $1 AND ar.status = 'Approved_By_Manager'`,
        [employee_id]
      );
      const retRes = await pool.query(
        `SELECT COUNT(*) FROM asset_returns ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.department_id = $1 AND ar.status = 'Approved_By_Manager'`,
        [employee_id]
      );
      requestCount = parseInt(reqRes.rows[0].count);
      returnCount = parseInt(retRes.rows[0].count);
    }

    res.json({ requests: requestCount, returns: returnCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 6. GET: My requests (Employee)
// ============================================
exports.getMyRequests = async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT ar.*, ac.category_name
       FROM asset_requests ar
       JOIN asset_categories ac ON ar.category_id = ac.category_id
       WHERE ar.employee_id = $1
       ORDER BY ar.request_date DESC`,
      [employee_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ============================================
// 7. PUT: Mark requests as read (glow disappears)
// ============================================
exports.markRequestsAsRead = async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    await pool.query(
      `UPDATE asset_requests SET is_read = TRUE WHERE employee_id = $1 AND status = 'Rejected'`,
      [employee_id]
    );
    res.json({ message: "Requests marked as read" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};