function notFound(_request, response) {
  response.status(404).json({ message: 'The requested API resource was not found.' });
}

function errorHandler(error, _request, response, _next) {
  if (error.code === 11000) {
    return response.status(409).json({ message: 'An account with this email already exists.' });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return response.status(400).json({ message: 'The submitted data is invalid.' });
  }

  console.error(error);
  response.status(500).json({ message: 'Something went wrong. Please try again later.' });
}

module.exports = { notFound, errorHandler };
