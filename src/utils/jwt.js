const jwt = require("jsonwebtoken");
const { getEnv } = require("../config/env");

function signAccessToken(payload) {
  return jwt.sign(payload, getEnv("JWT_SECRET", "upm-dev-secret"), {
    expiresIn: getEnv("JWT_EXPIRES_IN", "1d"),
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, getEnv("JWT_SECRET", "upm-dev-secret"));
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
