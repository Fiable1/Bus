const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

router.post('/', [
  body('transactionDate').isISO8601().withMessage('Valid transaction date is required'),
  body('quantityMoved').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('transactionType').isIn(['stockIn', 'stockOut']).withMessage('Type must be stockIn or stockOut'),
  body('product').notEmpty().withMessage('Product is required'),
  body('productCode').notEmpty().withMessage('Product code is required'),
  body('productName').notEmpty().withMessage('Product name is required'),
  body('warehouse').notEmpty().withMessage('Warehouse is required'),
  body('warehouseCode').notEmpty().withMessage('Warehouse code is required'),
  body('warehouseName').notEmpty().withMessage('Warehouse name is required')
], transactionController.createTransaction);

router.get('/', transactionController.getTransactions);
router.get('/report/stats', transactionController.getReportStats);
router.get('/:id', transactionController.getTransactionById);

router.put('/:id', [
  body('transactionDate').optional().isISO8601().withMessage('Valid transaction date is required'),
  body('quantityMoved').optional().isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  body('transactionType').optional().isIn(['stockIn', 'stockOut']).withMessage('Type must be stockIn or stockOut')
], transactionController.updateTransaction);

router.delete('/:id', transactionController.deleteTransaction);

module.exports = router;
