const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { category_id, reason, request_id: sourceRequestId, employee_id: targetEmployeeId } =
      req.body;
    const rm_employee_id = req.user.employee_id;

    if (!category_id) {
      return res.status(400).json({ error: 'category_id is required' });
    }

    const rmDeptRes = await pool.query(
      `SELECT department_id FROM employees WHERE employee_id = $1`,
      [rm_employee_id]
    );
    const rmDeptId = rmDeptRes.rows[0]?.department_id;

    if (rmDeptId) {
      const availableInDept = await pool.query(
        `SELECT asset_id
         FROM assets
         WHERE dept_id = $1
           AND category_id = $2
           AND LOWER(TRIM(status)) = 'available'
         LIMIT 1`,
        [rmDeptId, category_id]
      );

      if (availableInDept.rows.length > 0) {
        return res.status(400).json({
          error:
            'An available asset in this category already exists in your department. Assign it directly instead of requesting from Admin.',
        });
      }
    }

    const assigneeCheckId = targetEmployeeId || rm_employee_id;

    if (!targetEmployeeId) {
      const activeAssignment = await pool.query(
        `SELECT aa.assignment_id
         FROM asset_assignments aa
         JOIN assets a ON aa.asset_id = a.asset_id
         WHERE aa.employee_id = $1 AND a.category_id = $2 AND aa.returned_on IS NULL`,
        [assigneeCheckId, category_id]
      );
      if (activeAssignment.rows.length > 0) {
        return res
          .status(400)
          .json({ error: 'You already have an active asset in this category.' });
      }
    }

    const duplicatePending = await pool.query(
      `SELECT request_id
       FROM admin_asset_requests
       WHERE rm_employee_id = $1
         AND category_id = $2
         AND status = 'Pending'
         AND (
           ($3::uuid IS NULL AND target_employee_id IS NULL)
           OR target_employee_id = $3::uuid
         )`,
      [rm_employee_id, category_id, targetEmployeeId || null]
    );
    if (duplicatePending.rows.length > 0) {
      return res
        .status(400)
        .json({ error: 'You already have a pending request to Admin for this category.' });
    }

    const newReq = await pool.query(
      `INSERT INTO admin_asset_requests (
         rm_employee_id,
         category_id,
         reason,
         status,
         request_date,
         source_request_id,
         target_employee_id
       )
       VALUES ($1, $2, $3, 'Pending', CURRENT_DATE, $4, $5)
       RETURNING *`,
      [
        rm_employee_id,
        category_id,
        reason,
        sourceRequestId || null,
        targetEmployeeId || null,
      ]
    );

    res.status(201).json({ message: 'Request sent to Admin', data: newReq.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/pending', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Only Admin' });
    const result = await pool.query(
      `SELECT aar.*,
              e.name as rm_name,
              COALESCE(te.department_id, e.department_id) as dept_id,
              te.name as target_employee_name,
              ac.category_name
       FROM admin_asset_requests aar
       JOIN employees e ON aar.rm_employee_id = e.employee_id
       LEFT JOIN employees te ON aar.target_employee_id = te.employee_id
       JOIN asset_categories ac ON aar.category_id = ac.category_id
       WHERE aar.status = 'Pending'
       ORDER BY aar.request_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my-requests', authMiddleware, async (req, res) => {
  try {
    const rm_employee_id = req.user.employee_id;
    const result = await pool.query(
      `SELECT aar.*, ac.category_name, te.name as target_employee_name
       FROM admin_asset_requests aar
       JOIN asset_categories ac ON aar.category_id = ac.category_id
       LEFT JOIN employees te ON aar.target_employee_id = te.employee_id
       WHERE aar.rm_employee_id = $1
       ORDER BY aar.request_date DESC`,
      [rm_employee_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/status', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      status,
      admin_comment,
      asset_id,
      create_if_missing,
      asset_tag,
      serial_number,
      dept_id,
    } = req.body;
    const request_id = req.params.id;
    const { role, employee_id: admin_id } = req.user;

    if (role !== 'Admin') {
      client.release();
      return res.status(403).json({ error: 'Only Admin' });
    }

    await client.query('BEGIN');

    const existingReq = await client.query(
      `SELECT aar.*,
              e.department_id AS rm_dept_id,
              te.department_id AS target_dept_id
       FROM admin_asset_requests aar
       JOIN employees e ON aar.rm_employee_id = e.employee_id
       LEFT JOIN employees te ON aar.target_employee_id = te.employee_id
       WHERE aar.request_id = $1`,
      [request_id]
    );

    if (existingReq.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }

    const reqRow = existingReq.rows[0];
    let resolvedAssetId = asset_id;
    const targetDeptId = dept_id || reqRow.target_dept_id || reqRow.rm_dept_id;

    if (status === 'Approved') {
      if (!resolvedAssetId && create_if_missing) {
        if (!targetDeptId || !reqRow.category_id) {
          await client.query('ROLLBACK');
          return res.status(400).json({
            error: 'Missing department or category to create asset',
          });
        }

        const tagToUse =
          (asset_tag && asset_tag.trim()) ||
          `DEPT-${String(targetDeptId).slice(0, 4).toUpperCase()}-${Date.now()}`;

        const createdAsset = await client.query(
          `INSERT INTO assets (asset_tag, serial_number, status, category_id, dept_id)
           VALUES ($1, $2, 'Available', $3, $4)
           RETURNING *`,
          [
            tagToUse,
            serial_number ? serial_number.trim() : null,
            reqRow.category_id,
            targetDeptId,
          ]
        );
        resolvedAssetId = createdAsset.rows[0].asset_id;
      }

      if (resolvedAssetId) {
        const assetCheck = await client.query(
          `SELECT status, category_id, dept_id FROM assets WHERE asset_id = $1 FOR UPDATE`,
          [resolvedAssetId]
        );
        if (assetCheck.rows.length === 0) {
          await client.query('ROLLBACK');
          return res.status(404).json({ error: 'Asset not found' });
        }
        if (String(assetCheck.rows[0].status || '').trim().toLowerCase() !== 'available') {
          await client.query('ROLLBACK');
          return res.status(400).json({ error: 'Asset not available' });
        }
        if (
          reqRow.category_id &&
          String(assetCheck.rows[0].category_id) !== String(reqRow.category_id)
        ) {
          await client.query('ROLLBACK');
          return res
            .status(400)
            .json({ error: 'Asset category does not match requested category' });
        }
        if (
          targetDeptId &&
          assetCheck.rows[0].dept_id &&
          String(assetCheck.rows[0].dept_id) !== String(targetDeptId)
        ) {
          await client.query('ROLLBACK');
          return res
            .status(400)
            .json({ error: 'Asset department does not match requester department' });
        }
      }
    }

    const updatedReq = await client.query(
      `UPDATE admin_asset_requests
       SET status = $1, admin_comment = $2, is_read = FALSE
       WHERE request_id = $3 RETURNING *`,
      [status, admin_comment || null, request_id]
    );
    const reqData = updatedReq.rows[0];
    const assigneeId = reqRow.target_employee_id || reqData.rm_employee_id;

    if (status === 'Approved' && resolvedAssetId) {
      await client.query(
        `INSERT INTO asset_assignments (asset_id, employee_id, assigned_by, assigned_on)
         VALUES ($1, $2, $3, CURRENT_DATE)`,
        [resolvedAssetId, assigneeId, admin_id]
      );
      await client.query(
        `UPDATE assets SET status = 'Assigned' WHERE asset_id = $1`,
        [resolvedAssetId]
      );
    }

    if (status === 'Approved' && reqRow.source_request_id) {
      await client.query(
        `UPDATE asset_requests
         SET status = 'Approved_By_RM',
             rm_comment = COALESCE($1, rm_comment),
             is_read = FALSE
         WHERE request_id = $2`,
        [admin_comment || 'Approved and assigned by Admin', reqRow.source_request_id]
      );
    }

    await client.query('COMMIT');
    res.json({
      message: `Admin request ${status}`,
      data: reqData,
      asset_id: resolvedAssetId || null,
      assigned_to_employee_id: status === 'Approved' && resolvedAssetId ? assigneeId : null,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Duplicate asset_tag. Please use a unique tag.' });
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;