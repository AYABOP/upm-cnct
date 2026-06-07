const { AppError } = require("../utils/app-error");

function validate(schema = {}) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === "")) {
        errors.push(`${field} is required.`);
        continue;
      }

      if (value === undefined || value === null) {
        continue;
      }

      if (rules.type && typeof value !== rules.type) {
        errors.push(`${field} must be of type ${rules.type}.`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(", ")}.`);
      }

      if (rules.minLength && String(value).length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters long.`);
      }
    }

    if (errors.length > 0) {
      return next(new AppError("Validation failed.", 422, errors));
    }

    return next();
  };
}

module.exports = {
  validate,
};
