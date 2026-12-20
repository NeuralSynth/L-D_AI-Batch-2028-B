// The error handler in app.js turns this into a JSON response with that status.
export const httpError = (status, message) =>
  Object.assign(new Error(message), { status });
