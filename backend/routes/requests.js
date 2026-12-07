const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { category_id, reason, is_self_request } = req.body;
    const employee_id = req.user.employee_id;
    const role = req.user.role;

    if (role === 'Reporting Manager') {
      return res.status(403).json({
        error: 'Reporting Manager cannot create requests; RM only approves and assigns.',
      });
    }

    if (!category_id) {
      return res.status(400).json({ error: 'category_id is required.' });
    }

    const hasAsset = await pool.query(
      `SELECT a.asset_id
       FROM asset_assignments aa
       JOIN assets a ON aa.asset_id = a.asset_id
       WHERE aa.employee_id = $1 AND a.category_id = $2 AND aa.returned_on IS NULL`,
      [employee_id, category_id]
    );
    if (hasAsset.rows.length > 0) {
      return res
        .status(400)
        .json({ error: 'You already have an active asset in this category assigned to you.' });
    }

    const existingRequest = await pool.query(
      `SELECT *
       FROM asset_requests
       WHERE employee_id = $1
         AND category_id = $2
         AND status IN ('Pending', 'Approved_By_Manager', 'Approved_By_RM')`,
      [employee_id, category_id]
    );
    if (existingRequest.rows.length > 0) {
      return res
        .status(400)
        .json({ error: 'You already have an active request for this category.' });
    }

    const initialStatus = role === 'Manager' ? 'Approved_By_Manager' : 'Pending';
    const autoComment =
      role === 'Manager' && is_self_request
        ? 'Auto-approved self request by Manager; sent to Reporting Manager.'
        : null;

    const newRequest = await pool.query(
      `INSERT INTO asset_requests (employee_id, category_id, reason, request_date, status, manager_comment)
       VALUES ($1, $2, $3, CURRENT_DATE, $4, $5) RETURNING *`,
      [employee_id, category_id, reason, initialStatus, autoComment]
    );

    res.status(201).json({ message: 'Request sent successfully', data: newRequest.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';

    if (role === 'Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.manager_id = $1
          AND ar.employee_id <> $1
          AND ar.status = 'Pending'
          AND NOT EXISTS (
            SELECT 1
            FROM admin_asset_requests aar
            WHERE aar.source_request_id = ar.request_id
              AND aar.status IN ('Approved', 'Rejected', 'Cancelled')
          )
        ORDER BY ar.request_date DESC, ar.request_id DESC
      `;
    } else if (role === 'Reporting Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        WHERE e.reporting_manager_id = $1
          AND ar.status = 'Approved_By_Manager'
          AND NOT EXISTS (
            SELECT 1
            FROM admin_asset_requests aar
            WHERE aar.source_request_id = ar.request_id
              AND aar.status IN ('Approved', 'Rejected', 'Cancelled')
          )
        ORDER BY ar.request_date DESC, ar.request_id DESC
      `;
    } else {
      return res.status(403).json({ error: 'Unauthorized role' });
    }

    const result = await pool.query(query, [employee_id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;

    if (role === 'Manager') {
      const teamRequests = await pool.query(
        `SELECT ar.*, e.name as requester_name, e.department_id as dept_id, ac.category_name
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         WHERE e.manager_id = $1
           AND ar.employee_id <> $1
           AND ar.status IN ('Approved_By_Manager', 'Approved_By_RM', 'Rejected')
         ORDER BY ar.request_date DESC, ar.request_id DESC`,
        [employee_id]
      );

      const myRequests = await pool.query(
        `SELECT ar.*, ac.category_name
         FROM asset_requests ar
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         WHERE ar.employee_id = $1
         ORDER BY ar.request_date DESC, ar.request_id DESC`,
        [employee_id]
      );

      return res.json({
        teamRequests: teamRequests.rows,
        myRequests: myRequests.rows,
      });
    }

    if (role === 'Reporting Manager') {
      const result = await pool.query(
        `SELECT ar.*, e.name as requester_name, e.department_id as dept_id, ac.category_name
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         WHERE e.reporting_manager_id = $1
           AND ar.status IN ('Approved_By_RM', 'Rejected')
         ORDER BY ar.request_date DESC, ar.request_id DESC`,
        [employee_id]
      );
      return res.json(result.rows);
    }

    return res.status(403).json({ error: 'Unauthorized role' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { status, manager_comment, asset_id } = req.body;
    const request_id = req.params.id;
    const role = req.user.role;
    const actor_id = req.user.employee_id;

    let newStatus = status;

    if (role === 'Manager' && status === 'Approved') {
      newStatus = 'Approved_By_Manager';
    } else if (role === 'Reporting Manager' && status === 'Approved') {
      newStatus = 'Approved_By_RM';
    } else if (status === 'Rejected') {
      newStatus = 'Rejected';
    }

    const customNote =
      manager_comment && String(manager_comment).trim()
        ? String(manager_comment).trim()
        : '';
    const effectiveComment =
      newStatus === 'Rejected' && role === 'Reporting Manager'
        ? customNote || 'Rejected by Reporting Manager'
        : customNote || null;

    await client.query('BEGIN');

    const updateQuery = `
      UPDATE asset_requests
      SET status = $1,
          rm_comment = CASE WHEN $2 = 'Reporting Manager' THEN $3 ELSE rm_comment END,
          manager_comment = CASE WHEN $2 <> 'Reporting Manager' THEN $3 ELSE manager_comment END,
          is_read = FALSE
      WHERE request_id = $4 RETURNING *
    `;

    const result = await client.query(updateQuery, [
      newStatus,
      role,
      effectiveComment,
      request_id,
    ]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }

    const reqData = result.rows[0];

    if (newStatus === 'Rejected' && role === 'Reporting Manager') {
      const cancelComment =
        customNote && !customNote.toLowerCase().startsWith('rejected by reporting manager')
          ? `Source request rejected by Reporting Manager (${customNote}) — asset no longer needed.`
          : 'Source request rejected by Reporting Manager — asset no longer needed.';

      await client.query(
        `UPDATE admin_asset_requests
         SET status = 'Cancelled',
             admin_comment = $1,
             is_read = FALSE
         WHERE status = 'Pending'
           AND (
             source_request_id = $2
             OR (
               source_request_id IS NULL
               AND target_employee_id = $3
               AND category_id = $4
             )
           )`,
        [cancelComment, reqData.request_id, reqData.employee_id, reqData.category_id]
      );
    }

    if (newStatus === 'Approved_By_RM' && asset_id) {
      const assetCheck = await client.query(
        `SELECT status, dept_id, category_id FROM assets WHERE asset_id = $1 FOR UPDATE`,
        [asset_id]
      );
      if (assetCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Asset not found' });
      }
      if (String(assetCheck.rows[0].status || '').trim().toLowerCase() !== 'available') {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Asset is already assigned!' });
      }
      if (
        reqData.category_id &&
        String(assetCheck.rows[0].category_id) !== String(reqData.category_id)
      ) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: 'Asset category does not match the requested category.',
        });
      }

      if (role === 'Reporting Manager') {
        const rmRes = await client.query(
          `SELECT department_id FROM employees WHERE employee_id = $1`,
          [actor_id]
        );
        const rmDept = rmRes.rows[0]?.department_id;
        const assetDept = assetCheck.rows[0].dept_id;

        if (rmDept && assetDept && String(assetDept) !== String(rmDept)) {
          await client.query('ROLLBACK');
          return res.status(403).json({
            error: 'You can only assign assets from your department.',
          });
        }
      }

      const alreadyAssigned = await client.query(
        `SELECT * FROM asset_assignments
         WHERE asset_id = $1 AND employee_id = $2 AND returned_on IS NULL`,
        [asset_id, reqData.employee_id]
      );
      if (alreadyAssigned.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'This asset is already assigned to this person.' });
      }

      await client.query(
        `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on)
         VALUES ($1, $2, $3, CURRENT_DATE)`,
        [asset_id, reqData.employee_id, actor_id]
      );
      await client.query(
        `UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`,
        [asset_id]
      );
    }

    await client.query('COMMIT');
    res.json({ message: `Request updated to ${newStatus}`, data: reqData });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

router.get('/sidebar-counts', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let requestCount = 0;
    let returnCount = 0;

    if (role === 'Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*)
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.manager_id = $1
           AND ar.employee_id <> $1
           AND ar.status = 'Pending'`,
        [employee_id]
      );
      const retRes = await pool.query(
        `SELECT COUNT(*) FROM asset_returns ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.manager_id = $1 AND ar.status = 'Pending'`,
        [employee_id]
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
      returnCount = parseInt(retRes.rows[0].count, 10);
    } else if (role === 'Reporting Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*)
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.reporting_manager_id = $1
           AND ar.status = 'Approved_By_Manager'
           AND NOT EXISTS (
             SELECT 1
             FROM admin_asset_requests aar
             WHERE aar.source_request_id = ar.request_id
               AND aar.status IN ('Approved', 'Rejected', 'Cancelled')
           )`,
        [employee_id]
      );
      const retRes = await pool.query(
        `SELECT COUNT(*) FROM asset_returns ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.reporting_manager_id = $1 AND ar.status = 'Approved_By_Manager'`,
        [employee_id]
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
      returnCount = parseInt(retRes.rows[0].count, 10);
    }

    res.json({ requests: requestCount, returns: returnCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my-requests', authMiddleware, async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT ar.*, ac.category_name
       FROM asset_requests ar
       JOIN asset_categories ac ON ar.category_id = ac.category_id
       WHERE ar.employee_id = $1
       ORDER BY ar.request_date DESC, ar.request_id DESC`,
      [employee_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/mark-as-read', authMiddleware, async (req, res) => {
  try {
    const employee_id = req.user.employee_id;
    await pool.query(
      `UPDATE asset_requests SET is_read = TRUE
       WHERE employee_id = $1 AND status = 'Rejected'`,
      [employee_id]
    );
    res.json({ message: 'Requests marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;