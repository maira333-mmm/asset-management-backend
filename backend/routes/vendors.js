const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Vendors
 *   description: Vendor Management APIs
 */

/**
 * @swagger
 * /api/vendors:
 *   post:
 *     summary: Create a new vendor (Super Admin only)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: Get all vendors
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authMiddleware, checkRole('Super Admin'), vendorController.createVendor);
router.get('/', authMiddleware, vendorController.getAllVendors);

module.exports = router;