const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');

router.post('/', [
  body('warehouseName').notEmpty().withMessage('Warehouse name is required'),
  body('warehouseLocation').notEmpty().withMessage('Warehouse location is required')
], warehouseController.createWarehouse);

router.get('/', warehouseController.getWarehouses);
router.get('/:id', warehouseController.getWarehouseById);

router.put('/:id', [
  body('warehouseName').optional().notEmpty().withMessage('Warehouse name cannot be empty'),
  body('warehouseLocation').optional().notEmpty().withMessage('Warehouse location cannot be empty')
], warehouseController.updateWarehouse);

router.delete('/:id', warehouseController.deleteWarehouse);

module.exports = router;
