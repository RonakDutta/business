const rateLimit = require("express-rate-limit");

const MESSAGE = { error: "Too many tries. Wait a few minutes and try again." };

// Only failed sign-ins count. A whole room on one wifi can still sign in.
const signInLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: MESSAGE,
});

const formLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: MESSAGE,
});

module.exports = { signInLimit, formLimit };
