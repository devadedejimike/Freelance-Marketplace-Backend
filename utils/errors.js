function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function errorHandler(err, req, res, next) {
  if (err instanceof AppError)
    return res.status(err.status).json({ message: err.message });
  if (err && err.name === "ValidationError")
    return res.status(400).json({ message: err.message });
  if (err && err.code === 11000)
    return res.status(409).json({ message: "Duplicate value not allowed" });
  console.error("[error]", err);
  res.status(500).json({ message: "Internal server error" });
}

function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

module.exports = { asyncHandler, AppError, errorHandler, notFound };
