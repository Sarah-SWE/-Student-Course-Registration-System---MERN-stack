export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 does not catch rejected promises, so every async route is wrapped.
export const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);

export function errorHandler(err, req, res, next) {
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
}
