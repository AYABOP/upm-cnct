const { Parse } = require("../config/parse-client");
const { logger } = require("../config/logger");
const { errorResponse } = require("../utils/api-response");

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error.";
  let details = error.details || null;

  if (error instanceof Parse.Error) {
    statusCode = 400;
    message = error.message;
  }

  logger.error(message, {
    path: req.originalUrl,
    method: req.method,
    details,
    stack: error.stack,
  });

  res.status(statusCode).json(
    errorResponse({
      message,
      errors: details,
    })
  );
}

module.exports = {
  errorHandler,
};
