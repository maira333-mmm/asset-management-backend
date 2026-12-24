const pool = require('../config/db');

// @desc    Create a new asset
// @route   POST /api/assets
exports.createAsset = async (req, res) => {
  try {
    const {
      asset_tag, serial_number, status, purchase_date,
      category_id, vendor_id, location_id, dept_id,
    } = req.body;

    const newAsset = await pool.query(
      `INSERT INTO assets
       (asset_tag, serial_number, status, purchase_date, category_id, vendor_id, location_id, dept_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        asset_tag,
        serial_number,
        status,
        purchase_date || new Date().toISOString().slice(0, 10),
        category_id,
        vendor_id,
        location_id,
        dept_id,
      ]
    );

    res.status(201).json({ message: 'Asset created successfully', data: newAsset.rows[0] });
  } catch (err) {
    console.error('Error creating asset:', err.message);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Asset with this tag already exists.' });
    }
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Get all assets (role + department filtered)
// @route   GET /api/assets
exports.getAllAssets = async (req, res) => {
  try {
    let { role, department_id, employee_id } = req.user;

    // Agar JWT mein department_id nahi hai, DB se fetch karo
    if (!department_id && employee_id) {
      const empRes = await pool.query(
        `SELECT department_id FROM employees WHERE employee_id = $1`,
        [employee_id]
      );
      department_id = empRes.rows[0]?.department_id || null;
    }

    console.log('DEBUG getAllAssets:', { role, department_id, employee_id });

    let query = `
      SELECT a.*, d.department_name, c.category_name, v.vendor_name,
             l.building, l.floor, l.room
      FROM assets a
      LEFT JOIN departments d ON a.dept_id = d.department_id
      LEFT JOIN asset_categories c ON a.category_id = c.category_id
      LEFT JOIN vendors v ON a.vendor_id = v.vendor_id
      LEFT JOIN locations l ON a.location_id = l.location_id
    `;
    const params = [];

    // Super Admin → all assets; everyone else → only own department
    if (role !== 'Super Admin' && department_id) {
      query += ` WHERE a.dept_id = $1`;
      params.push(department_id);
    }

    query += ` ORDER BY a.asset_tag ASC`;

    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching assets:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Update an asset
// @route   PUT /api/assets/:id
exports.updateAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      asset_tag, serial_number, status, purchase_date,
      category_id, vendor_id, location_id, dept_id,
    } = req.body;

    const assetExists = await pool.query('SELECT * FROM assets WHERE asset_id = $1', [id]);
    if (assetExists.rows.length === 0) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const tagExists = await pool.query(
      'SELECT * FROM assets WHERE asset_tag = $1 AND asset_id != $2',
      [asset_tag, id]
    );
    if (tagExists.rows.length > 0) {
      return res.status(400).json({ message: 'Asset Tag is already in use by another asset.' });
    }

    const updatedAsset = await pool.query(
      `UPDATE assets
       SET asset_tag = $1, serial_number = $2, status = $3, purchase_date = $4,
           category_id = $5, vendor_id = $6, location_id = $7, dept_id = $8
       WHERE asset_id = $9 RETURNING *`,
      [
        asset_tag,
        serial_number,
        status,
        purchase_date || null,
        category_id,
        vendor_id,
        location_id,
        dept_id,
        id,
      ]
    );

    res.status(200).json({ message: 'Asset updated successfully', data: updatedAsset.rows[0] });
  } catch (err) {
    console.error('Error updating asset:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};

// @desc    Delete an asset
// @route   DELETE /api/assets/:id
exports.deleteAsset = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedAsset = await pool.query(
      'DELETE FROM assets WHERE asset_id = $1 RETURNING *',
      [id]
    );

    if (deletedAsset.rows.length === 0) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    res.status(200).json({ message: 'Asset deleted successfully' });
  } catch (err) {
    console.error('Error deleting asset:', err.message);
    res.status(500).json({ error: 'Server Error', details: err.message });
  }
};