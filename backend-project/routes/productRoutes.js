const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const productController = require('../controllers/productController');

router.post('/', [
  body('productName').notEmpty().withMessage('Product name is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('quantityInStock').isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be a non-negative number'),
  body('supplierName').notEmpty().withMessage('Supplier name is required'),
  body('dateReceived').isISO8601().withMessage('Valid date is required')
], productController.createProduct);

router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

router.put('/:id', [
  body('productName').optional().notEmpty().withMessage('Product name cannot be empty'),
  body('category').optional().notEmpty().withMessage('Category cannot be empty'),
  body('quantityInStock').optional().isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer'),
  body('unitPrice').optional().isFloat({ min: 0 }).withMessage('Unit price must be a non-negative number')
], productController.updateProduct);

router.delete('/:id', productController.deleteProduct);

module.exports = router;
