const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const authMiddleware = require('../middleware/authMiddleware');
const checkRole = require('../middleware/roleMiddleware');

const ASSET_READ_ROLES = [
  'Super Admin',
  'Asset Admin',
  'Manager',
  'Employee',
  'Procurement',
  'Finance Manager',
  'Senior Management',
];

router.post('/', authMiddleware, checkRole(['Super Admin', 'Asset Admin']), assetController.createAsset);
router.get('/', authMiddleware, checkRole(ASSET_READ_ROLES), assetController.getAllAssets);
router.put('/:id', authMiddleware, checkRole(['Super Admin', 'Asset Admin']), assetController.updateAsset);
router.delete('/:id', authMiddleware, checkRole(['Super Admin', 'Asset Admin']), assetController.deleteAsset);

module.exports = router;