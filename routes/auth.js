const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new operator (Driver or Passenger)
 */
router.post('/signup', authController.signup);

/**
 * @route   POST /api/auth/login
 * @desc    Establish a secure link with the system
 */
router.post('/login', authController.login);

module.exports = router;