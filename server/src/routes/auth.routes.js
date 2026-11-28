const bcrypt = require('bcryptjs');
const express = require('express');
const { body } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { requireAuth } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');

const router = express.Router();

function createToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function authResponse(user) {
  return { token: createToken(user), user };
}

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be between 2 and 60 characters.'),
    body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters.')
  ],
  validateRequest,
  async (request, response, next) => {
    try {
      const { name, email, password } = request.body;
      const existingUser = await User.exists({ email });

      if (existingUser) {
        return response.status(409).json({ message: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({ name, email, passwordHash });
      response.status(201).json(authResponse(user));
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  validateRequest,
  async (request, response, next) => {
    try {
      const user = await User.findOne({ email: request.body.email }).select('+passwordHash');

      if (!user || !(await user.comparePassword(request.body.password))) {
        return response.status(401).json({ message: 'Email or password is incorrect.' });
      }

      response.json(authResponse(user));
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me', requireAuth, (request, response) => {
  response.json({ user: request.user });
});

module.exports = router;
