const { verifyAccessToken } = require("../utils/jwt");
const { AppError } = require("../utils/app-error");
const { isDevToken, authenticateDevToken } = require("../utils/dev-auth");

async function authenticate(req, res, next) {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    return next(new AppError("Authentication token is required.", 401));
  }

  const token = authorization.replace("Bearer ", "").trim();

  try {
    if (isDevToken(token)) {
      req.auth = await authenticateDevToken(token);
      return next();
    }
    req.auth = verifyAccessToken(token);
    return next();
  } catch (error) {
    return next(new AppError("Invalid or expired token.", 401));
  }
}

module.exports = {
  authenticate,
};
