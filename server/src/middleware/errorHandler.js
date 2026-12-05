export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  console.error("Unhandled error:", error);
  res.status(error.status || 500).json({ message: error.message || "Internal server error" });
}
