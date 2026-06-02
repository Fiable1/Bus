const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/register', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').isLength({ min: 3 }).withMessage('Password must be at least 3 characters'),
  body('phone').matches(/^(\+2507|07)\d{8}$/).withMessage('Phone must be a valid Rwandan number (+2507xxxxxxxx or 07xxxxxxxx)')
], userController.register);

router.post('/login', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
], userController.login);

module.exports = router;
