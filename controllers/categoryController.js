const pool = require('../config/db');

// @desc    Create a new category
// @route   POST /api/categories
exports.createCategory = async (req, res) => {
  try {
    const { category_name, parent_id, dept_id } = req.body;

    if (!category_name) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const newCategory = await pool.query(
      'INSERT INTO asset_categories (category_name, parent_id, dept_id) VALUES ($1, $2, $3) RETURNING *',
      [category_name.trim(), parent_id || null, dept_id || null]
    );

    res.status(201).json({
      message: 'Category created successfully',
      data: newCategory.rows[0],
    });
  } catch (err) {
    console.error('Error creating category:', err.message);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }
    res.status(500).json({ error: 'Server Error' });
  }
};

// @desc    Get all categories (flat — sab departments ko saari categories dikhein)
// @route   GET /api/categories
exports.getAllCategories = async (req, res) => {
  try {
    const allCategories = await pool.query(
      `SELECT c.category_id,
              c.category_name,
              c.parent_id,
              c.dept_id,
              p.category_name AS parent_name
       FROM asset_categories c
       LEFT JOIN asset_categories p ON c.parent_id = p.category_id
       ORDER BY COALESCE(p.category_name, c.category_name) ASC,
                CASE WHEN c.parent_id IS NULL THEN 0 ELSE 1 END ASC,
                c.category_name ASC`
    );
    res.status(200).json(allCategories.rows);
  } catch (err) {
    console.error('Error fetching categories:', err.message);
    res.status(500).json({ error: 'Server Error' });
  }
};