const notFound = (_req, res) => res.status(404).json({ error: 'Not found.' });

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status === 500) console.error(err);
  // Errors thrown with a status carry a message meant for the user; anything else stays generic.
  const message = status === 500 ? 'Something went wrong. Please try again.' : err.type === 'entity.parse.failed' ? 'Invalid request.' : err.message;
  res.status(status).json({ error: message, ...err.extra });
}

module.exports = { notFound, errorHandler };
