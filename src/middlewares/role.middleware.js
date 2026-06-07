const { AppError } = require("../utils/app-error");

function authorize(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.auth) {
      return next(new AppError("Authentication context is missing.", 401));
    }

    if (!allowedRoles.includes(req.auth.role)) {
      return next(new AppError("You are not allowed to access this resource.", 403));
    }

    return next();
  };
}

module.exports = {
  authorize,
};
