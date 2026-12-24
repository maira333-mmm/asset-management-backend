const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Employees
 *   description: Employee & Manager Management APIs
 */

/**
 * @swagger
 * /api/employees:
 *   post:
 *     summary: Create a new Employee or Manager (Super Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: Get all employees
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authMiddleware, checkRole('Super Admin'), employeeController.createEmployee);
router.get('/', authMiddleware, employeeController.getAllEmployees);

/**
 * @swagger
 * /api/employees/{id}:
 *   put:
 *     summary: Update an employee (Super Admin only)
 *     tags: [Employees]
 *   delete:
 *     summary: Delete an employee (Super Admin only)
 *     tags: [Employees]
 */
router.put('/:id', authMiddleware, checkRole('Super Admin'), employeeController.updateEmployee);

/**
 * @swagger
 * /api/employees/{id}/status:
 *   put:
 *     summary: Suspend or Activate an employee (Super Admin only)
 *     tags: [Employees]
 */
router.put('/:id/status', authMiddleware, checkRole('Super Admin'), employeeController.updateEmployeeStatus);

router.delete('/:id', authMiddleware, checkRole('Super Admin'), employeeController.deleteEmployee);

module.exports = router;