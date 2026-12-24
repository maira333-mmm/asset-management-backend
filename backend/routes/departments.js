const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Departments
 *   description: Department Management APIs
 */

/**
 * @swagger
 * /api/departments:
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Create a new department (Super Admin only)
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', authMiddleware, departmentController.getAllDepartments);
router.post('/', authMiddleware, checkRole('Super Admin'), departmentController.createDepartment);

/**
 * @swagger
 * /api/departments/{id}:
 *   delete:
 *     summary: Delete a department (Super Admin only)
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authMiddleware, checkRole('Super Admin'), departmentController.deleteDepartment);

module.exports = router;