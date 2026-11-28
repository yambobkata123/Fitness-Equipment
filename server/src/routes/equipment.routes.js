const express = require('express');
const { body, param, query } = require('express-validator');
const { Equipment, categories, conditions } = require('../models/equipment.model');
const { requireAuth } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');

const router = express.Router();

const equipmentFields = [
  body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Name must be between 3 and 100 characters.'),
  body('description').trim().isLength({ min: 20, max: 2000 }).withMessage('Description must be between 20 and 2000 characters.'),
  body('brand').trim().isLength({ min: 1, max: 60 }).withMessage('Brand is required.'),
  body('category').isIn(categories).withMessage('Choose a valid equipment category.'),
  body('condition').isIn(conditions).withMessage('Choose a valid condition.'),
  body('price').isFloat({ min: 0.01, max: 1000000 }).withMessage('Price must be greater than zero.').toFloat(),
  body('discountPrice').custom((value, { req }) => {
    if (value === undefined || value === null || value === '') return true;
    const discountPrice = Number(value);
    if (!Number.isFinite(discountPrice) || discountPrice < 0.01 || discountPrice > 1000000) {
      throw new Error('Discount price must be greater than zero.');
    }
    if (discountPrice >= Number(req.body.price)) {
      throw new Error('Discount price must be lower than the regular price.');
    }
    return true;
  }),
  body('imageUrl').isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Enter a valid image URL.'),
  body('location').trim().isLength({ min: 1, max: 100 }).withMessage('Location is required.')
];

function isOwner(equipment, userId) {
  return String(equipment.owner) === userId;
}

router.get(
  '/',
  [
    query('search').optional().trim().isLength({ max: 80 }),
    query('category').optional().isIn(categories)
  ],
  validateRequest,
  async (request, response, next) => {
    try {
      const filter = {};
      if (request.query.category) filter.category = request.query.category;
      if (request.query.search) filter.$text = { $search: request.query.search };

      const equipment = await Equipment.find(filter)
        .populate('owner', 'name')
        .sort({ createdAt: -1 })
        .limit(100);

      response.json({ items: equipment });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/mine', requireAuth, async (request, response, next) => {
  try {
    const equipment = await Equipment.find({ owner: request.user.id })
      .populate('owner', 'name')
      .sort({ updatedAt: -1 });
    response.json({ items: equipment });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Equipment ID is invalid.')],
  validateRequest,
  async (request, response, next) => {
    try {
      const equipment = await Equipment.findById(request.params.id).populate('owner', 'name');
      if (!equipment) {
        return response.status(404).json({ message: 'This equipment listing could not be found.' });
      }
      response.json({ item: equipment });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/', requireAuth, equipmentFields, validateRequest, async (request, response, next) => {
  try {
    const item = await Equipment.create({ ...request.body, owner: request.user.id });
    await item.populate('owner', 'name');
    response.status(201).json({ item });
  } catch (error) {
    next(error);
  }
});

router.patch(
  '/:id',
  requireAuth,
  [param('id').isMongoId().withMessage('Equipment ID is invalid.'), ...equipmentFields],
  validateRequest,
  async (request, response, next) => {
    try {
      const item = await Equipment.findById(request.params.id);
      if (!item) {
        return response.status(404).json({ message: 'This equipment listing could not be found.' });
      }
      if (!isOwner(item, request.user.id)) {
        return response.status(403).json({ message: 'You can only edit your own listings.' });
      }

      Object.assign(item, request.body);
      await item.save();
      await item.populate('owner', 'name');
      response.json({ item });
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/:id',
  requireAuth,
  [param('id').isMongoId().withMessage('Equipment ID is invalid.')],
  validateRequest,
  async (request, response, next) => {
    try {
      const item = await Equipment.findById(request.params.id);
      if (!item) {
        return response.status(404).json({ message: 'This equipment listing could not be found.' });
      }
      if (!isOwner(item, request.user.id)) {
        return response.status(403).json({ message: 'You can only delete your own listings.' });
      }

      await item.deleteOne();
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
