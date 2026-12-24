const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

/**
 * @swagger
 * tags:
 *   name: Locations
 *   description: Location Management APIs
 */

/**
 * @swagger
 * /api/locations:
 *   post:
 *     summary: Create a new location (Super Admin only)
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: Get all locations
 *     tags: [Locations]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authMiddleware, checkRole('Super Admin'), locationController.createLocation);
router.get('/', authMiddleware, locationController.getAllLocations);

module.exports = router;