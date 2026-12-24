const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * POST /api/requests
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { category_id, reason, asset_id } = req.body;
    const employee_id = req.user.employee_id;
    const role = req.user.role;
    const department_id = req.user.department_id;

    if (role === 'Asset Admin') {
      return res.status(403).json({
        error: 'Asset Admin cannot create requests; Asset Admin only approves and assigns.',
      });
    }

    if (!category_id) {
      return res.status(400).json({ error: 'category_id is required.' });
    }

    // Agar employee ne specific asset_id choose kiya hai, check karo wo us department ka hai
    if (asset_id && role !== 'Super Admin' && department_id) {
      const assetCheck = await pool.query(
        `SELECT dept_id FROM assets WHERE asset_id = $1`,
        [asset_id]
      );
      if (assetCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Asset not found.' });
      }
      if (String(assetCheck.rows[0].dept_id) !== String(department_id)) {
        return res.status(403).json({ error: 'You can only request assets from your own department.' });
      }
    }

    const hasAsset = await pool.query(
      `SELECT a.asset_id
       FROM asset_assignments aa
       JOIN assets a ON aa.asset_id = a.asset_id
       WHERE aa.employee_id = $1 AND a.category_id = $2 AND aa.returned_on IS NULL`,
      [employee_id, category_id]
    );
    if (hasAsset.rows.length > 0) {
      return res.status(400).json({
        error: 'You already have an active asset in this category assigned to you.',
      });
    }

    const existingRequest = await pool.query(
      `SELECT *
       FROM asset_requests
       WHERE employee_id = $1
         AND category_id = $2
         AND status IN (
           'Pending', 'Approved_By_Manager', 'Assigned', 'In_Use',
           'Pending_Procurement', 'Pending_Finance', 'Pending_Senior_Management',
           'Approved_to_Buy', 'Ordered', 'Ready_to_Assign'
         )`,
      [employee_id, category_id]
    );
    if (existingRequest.rows.length > 0) {
      return res.status(400).json({
        error: 'You already have an active request for this category.',
      });
    }

    const initialStatus = role === 'Manager' ? 'Approved_By_Manager' : 'Pending';
    const initialComment =
      role === 'Manager'
        ? `Auto-forwarded to Asset Admin (Request by Manager).`
        : null;

    const newRequest = await pool.query(
      `INSERT INTO asset_requests (employee_id, category_id, reason, request_date, status, manager_comment)
       VALUES ($1, $2, $3, CURRENT_DATE, $4, $5) RETURNING *`,
      [employee_id, category_id, reason, initialStatus, initialComment]
    );

    res.status(201).json({ message: 'Request sent successfully', data: newRequest.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/requests/pending
 */
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let query = '';
    let params = [employee_id];

    if (role === 'Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
               d.department_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        LEFT JOIN departments d ON e.department_id = d.department_id
        WHERE e.manager_id = $1
          AND ar.employee_id <> $1
          AND ar.status = 'Pending'
        ORDER BY ar.request_date DESC, ar.request_id DESC
      `;
    } else if (role === 'Asset Admin') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
               d.department_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        LEFT JOIN departments d ON e.department_id = d.department_id
        WHERE e.asset_admin_id = $1
          AND ar.status IN ('Approved_By_Manager', 'Ordered', 'Ready_to_Assign')
        ORDER BY ar.request_date DESC, ar.request_id DESC
      `;
    } else if (role === 'Procurement') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
               d.department_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        LEFT JOIN departments d ON e.department_id = d.department_id
        WHERE ar.status IN ('Pending_Procurement', 'Approved_to_Buy')
        ORDER BY ar.request_date DESC
      `;
      params = [];
    } else if (role === 'Finance Manager') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
               d.department_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        LEFT JOIN departments d ON e.department_id = d.department_id
        WHERE ar.status = 'Pending_Finance'
        ORDER BY ar.request_date DESC
      `;
      params = [];
    } else if (role === 'Senior Management') {
      query = `
        SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
               d.department_name, ac.category_name
        FROM asset_requests ar
        JOIN employees e ON ar.employee_id = e.employee_id
        JOIN asset_categories ac ON ar.category_id = ac.category_id
        LEFT JOIN departments d ON e.department_id = d.department_id
        WHERE ar.status = 'Pending_Senior_Management'
        ORDER BY ar.request_date DESC
      `;
      params = [];
    } else {
      return res.status(403).json({ error: 'Unauthorized role' });
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/requests/history
 */
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;

    if (role === 'Manager') {
      const teamRequests = await pool.query(
        `SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
                d.department_name, ac.category_name
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         LEFT JOIN departments d ON e.department_id = d.department_id
         WHERE e.manager_id = $1
           AND ar.employee_id <> $1
           AND ar.status NOT IN ('Pending')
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
      return res.json({ teamRequests: teamRequests.rows, myRequests: myRequests.rows });
    }

    if (role === 'Asset Admin') {
      const result = await pool.query(
        `SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
                d.department_name, ac.category_name
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         LEFT JOIN departments d ON e.department_id = d.department_id
         WHERE e.asset_admin_id = $1
           AND ar.status NOT IN ('Pending', 'Approved_By_Manager', 'Ordered', 'Ready_to_Assign')
         ORDER BY ar.request_date DESC, ar.request_id DESC`,
        [employee_id]
      );
      return res.json(result.rows);
    }

    if (['Procurement', 'Finance Manager', 'Senior Management'].includes(role)) {
      const result = await pool.query(
        `SELECT ar.*, e.name as requester_name, e.department_id as dept_id,
                d.department_name, ac.category_name
         FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         JOIN asset_categories ac ON ar.category_id = ac.category_id
         LEFT JOIN departments d ON e.department_id = d.department_id
         WHERE ar.status IN (
           'Pending_Procurement', 'Pending_Finance', 'Pending_Senior_Management',
           'Approved_to_Buy', 'Ordered', 'Ready_to_Assign', 'Assigned', 'In_Use'
         )
         ORDER BY ar.request_date DESC, ar.request_id DESC`,
        []
      );
      return res.json(result.rows);
    }

    return res.status(403).json({ error: 'Unauthorized role' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/requests/:id/status
 */
router.put('/:id/status', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const { status, manager_comment, asset_id, cost, asset_tag, serial_number, vendor_id } = req.body;
    const request_id = req.params.id;
    const role = req.user.role;
    const actor_id = req.user.employee_id;

    await client.query('BEGIN');

    const reqRes = await client.query(
      `SELECT ar.*, e.department_id
       FROM asset_requests ar
       JOIN employees e ON ar.employee_id = e.employee_id
       WHERE ar.request_id = $1 FOR UPDATE`,
      [request_id]
    );
    if (reqRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }
    const reqRow = reqRes.rows[0];

    if (String(reqRow.employee_id) === String(actor_id)) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'You cannot approve or reject your own request.' });
    }

    let newStatus = null;
    let commentField = 'manager_comment';

    // ---- Manager ----
    if (role === 'Manager' && reqRow.status === 'Pending') {
      if (status === 'Approved') newStatus = 'Approved_By_Manager';
      else if (status === 'Rejected') newStatus = 'Rejected';
      commentField = 'manager_comment';
    }
    // ---- Asset Admin (assign or send to Procurement) ----
    else if (role === 'Asset Admin' && reqRow.status === 'Approved_By_Manager') {
      commentField = 'rm_comment';
      if (status === 'Rejected') {
        newStatus = 'Rejected';
      } else if (status === 'Approved') {
        if (asset_id) {
          const assetCheck = await client.query(
            `SELECT status, category_id, dept_id FROM assets WHERE asset_id = $1 FOR UPDATE`,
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
          if (String(assetCheck.rows[0].category_id) !== String(reqRow.category_id)) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Asset category does not match the requested category.' });
          }

          const rmRes = await client.query(
            `SELECT department_id FROM employees WHERE employee_id = $1`,
            [actor_id]
          );
          const rmDept = rmRes.rows[0]?.department_id;
          const assetDept = assetCheck.rows[0].dept_id;
          if (rmDept && assetDept && String(assetDept) !== String(rmDept)) {
            await client.query('ROLLBACK');
            return res.status(403).json({ error: 'You can only assign assets from your department.' });
          }

          const alreadyAssigned = await client.query(
            `SELECT 1 FROM asset_assignments
             WHERE asset_id = $1 AND employee_id = $2 AND returned_on IS NULL`,
            [asset_id, reqRow.employee_id]
          );
          if (alreadyAssigned.rows.length > 0) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'This asset is already assigned to this person.' });
          }

          await client.query(
            `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on)
             VALUES ($1, $2, $3, CURRENT_DATE)`,
            [asset_id, reqRow.employee_id, actor_id]
          );
          await client.query(`UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`, [asset_id]);
          newStatus = 'Assigned';
        } else {
          newStatus = 'Pending_Procurement';
        }
      }
    }
    // ---- Procurement: quotes (save cost) ----
    else if (role === 'Procurement' && reqRow.status === 'Pending_Procurement' && status === 'ForwardToFinance') {
      newStatus = 'Pending_Finance';
      commentField = 'rm_comment';

      if (cost !== undefined && cost !== null && String(cost).trim() !== '') {
        await client.query(
          `UPDATE asset_requests SET cost = $1 WHERE request_id = $2`,
          [Number(cost) || 0, request_id]
        );
      }
    }
    // ---- Finance Manager: budget ----
    else if (role === 'Finance Manager' && reqRow.status === 'Pending_Finance') {
      const thresholdRes = await client.query(
        `SELECT senior_approval_threshold FROM system_settings ORDER BY id ASC LIMIT 1`
      );
      const threshold = Number(thresholdRes.rows[0]?.senior_approval_threshold || 50000);

      const finalCost =
        cost !== undefined && cost !== null && String(cost).trim() !== ''
          ? Number(cost)
          : Number(reqRow.cost || 0);

      if (status === 'Approved') {
        newStatus = finalCost > threshold ? 'Pending_Senior_Management' : 'Approved_to_Buy';
      } else if (status === 'Rejected') {
        newStatus = 'Rejected';
      }
      commentField = 'rm_comment';
    }
    // ---- Senior Management: high-cost ----
    else if (role === 'Senior Management' && reqRow.status === 'Pending_Senior_Management') {
      if (status === 'Approved') newStatus = 'Approved_to_Buy';
      else if (status === 'Rejected') newStatus = 'Rejected';
      commentField = 'rm_comment';
    }
    // ---- Procurement: Order from vendor ----
    else if (role === 'Procurement' && reqRow.status === 'Approved_to_Buy' && status === 'Ordered') {
      if (vendor_id) {
        await client.query(`UPDATE asset_requests SET vendor_id = $1 WHERE request_id = $2`, [vendor_id, request_id]);
      }
      newStatus = 'Ordered';
      commentField = 'rm_comment';
    }
    // ---- Asset Admin: Receive & Register ----
    else if (role === 'Asset Admin' && reqRow.status === 'Ordered' && status === 'Received') {
      const {
        asset_tag: bodyTag,
        serial_number: bodySerial,
        purchase_date: bodyDate,
        vendor_id: bodyVendorId,
        location_id: bodyLocationId,
        dept_id: bodyDeptId,
      } = req.body;

      const finalDeptId = bodyDeptId || reqRow.department_id;
      const finalVendorId = bodyVendorId || reqRow.vendor_id || null;
      const finalDate = bodyDate || new Date().toISOString().slice(0, 10);

      let newAssetId = asset_id;
      if (!newAssetId) {
        const created = await client.query(
          `INSERT INTO assets
             (asset_tag, serial_number, status, purchase_date,
              category_id, vendor_id, location_id, dept_id)
           VALUES ($1, $2, 'Available', $3, $4, $5, $6, $7)
           RETURNING asset_id`,
          [
            bodyTag || asset_tag || `AUTO-${Date.now()}`,
            bodySerial || serial_number || null,
            finalDate,
            reqRow.category_id,
            finalVendorId,
            bodyLocationId || null,
            finalDeptId,
          ]
        );
        newAssetId = created.rows[0].asset_id;
      }

      newStatus = 'Ready_to_Assign';
      commentField = 'rm_comment';
      req.body._newAssetId = newAssetId;
    }
    // ---- Asset Admin: Assign ----
    else if (role === 'Asset Admin' && reqRow.status === 'Ready_to_Assign' && status === 'Assigned') {
      if (!asset_id) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'asset_id required to assign' });
      }
      await client.query(
        `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on)
         VALUES ($1, $2, $3, CURRENT_DATE)`,
        [asset_id, reqRow.employee_id, actor_id]
      );
      await client.query(`UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`, [asset_id]);
      newStatus = 'Assigned';
      commentField = 'rm_comment';
    }

    if (!newStatus) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: `Invalid transition from ${reqRow.status} by ${role}` });
    }

    const updateQ = `
      UPDATE asset_requests
      SET status = $1,
          ${commentField} = COALESCE($2, ${commentField}),
          is_read = FALSE
      WHERE request_id = $3 RETURNING *`;
    const updated = await client.query(updateQ, [newStatus, manager_comment || null, request_id]);

    await client.query('COMMIT');
    res.json({
      message: `Request updated to ${newStatus}`,
      data: updated.rows[0],
      new_asset_id: req.body._newAssetId || null,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

/**
 * PUT /api/requests/:id/confirm-receipt
 */
router.put('/:id/confirm-receipt', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const request_id = req.params.id;
    const actor_id = req.user.employee_id;

    await client.query('BEGIN');

    // 🔥 FIX: FOR UPDATE OF ar (sirf asset_requests lock hoga, LEFT JOIN wala asset_assignments nahi)
    const reqRes = await client.query(
      `SELECT ar.*, aa.asset_id AS assigned_asset_id
       FROM asset_requests ar
       LEFT JOIN asset_assignments aa
         ON aa.employee_id = ar.employee_id AND aa.returned_on IS NULL
       WHERE ar.request_id = $1
       ORDER BY aa.assigned_on DESC NULLS LAST
       LIMIT 1
       FOR UPDATE OF ar`,
      [request_id]
    );
    if (reqRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }
    const reqRow = reqRes.rows[0];

    if (String(reqRow.employee_id) !== String(actor_id)) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Only the requester can confirm receipt.' });
    }
    if (reqRow.status !== 'Assigned') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Request is not in Assigned state.' });
    }

    await client.query(
      `UPDATE asset_requests
       SET status = 'In_Use', received_at = NOW(), in_use_at = NOW()
       WHERE request_id = $1 RETURNING *`,
      [request_id]
    );
    if (reqRow.assigned_asset_id) {
      await client.query(`UPDATE assets SET status = 'In Use' WHERE asset_id = $1`, [reqRow.assigned_asset_id]);
    }

    await client.query('COMMIT');
    res.json({ message: 'Receipt confirmed. Asset is now In Use.' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

/**
 * GET /api/requests/sidebar-counts
 */
router.get('/sidebar-counts', authMiddleware, async (req, res) => {
  try {
    const { employee_id, role } = req.user;
    let requestCount = 0;
    let returnCount = 0;

    if (role === 'Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.manager_id = $1 AND ar.employee_id <> $1 AND ar.status = 'Pending'`,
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
    } else if (role === 'Asset Admin') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.asset_admin_id = $1
           AND ar.status IN ('Approved_By_Manager', 'Ordered', 'Ready_to_Assign')`,
        [employee_id]
      );
      const retRes = await pool.query(
        `SELECT COUNT(*) FROM asset_returns ar
         JOIN employees e ON ar.employee_id = e.employee_id
         WHERE e.asset_admin_id = $1 AND ar.status = 'Pending'`,
        [employee_id]
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
      returnCount = parseInt(retRes.rows[0].count, 10);
    } else if (role === 'Procurement') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests WHERE status IN ('Pending_Procurement','Approved_to_Buy')`,
        []
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
    } else if (role === 'Finance Manager') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests WHERE status = 'Pending_Finance'`,
        []
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
    } else if (role === 'Senior Management') {
      const reqRes = await pool.query(
        `SELECT COUNT(*) FROM asset_requests WHERE status = 'Pending_Senior_Management'`,
        []
      );
      requestCount = parseInt(reqRes.rows[0].count, 10);
    }

    res.json({ requests: requestCount, returns: returnCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/requests/my-requests
 */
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

/**
 * PUT /api/requests/mark-as-read
 */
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