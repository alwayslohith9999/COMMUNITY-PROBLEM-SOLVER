function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(err, req, res, _next) {
  console.error("[ERROR]", err);
  let status = err.statusCode || 500;
  if (err.name === "ValidationError") status = 400;
  if (err.name === "CastError") status = 400;
  if (err.code === 11000) status = 409;
  res.status(status).json({
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
