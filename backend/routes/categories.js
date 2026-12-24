const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

const CATEGORY_READ_ROLES = [
  'Super Admin',
  'Asset Admin',
  'Manager',
  'Employee',
  'Procurement',
  'Finance Manager',
  'Senior Management',
];

router.post('/', authMiddleware, checkRole('Super Admin'), categoryController.createCategory);
router.get('/', authMiddleware, checkRole(CATEGORY_READ_ROLES), categoryController.getAllCategories);

module.exports = router;