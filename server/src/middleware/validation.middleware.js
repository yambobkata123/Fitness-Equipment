const { validationResult } = require('express-validator');

function validateRequest(request, response, next) {
  const errors = validationResult(request);

  if (!errors.isEmpty()) {
    return response.status(400).json({
      message: 'Please check the submitted information.',
      errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }

  next();
}

module.exports = { validateRequest };
