const express = require("express");
const { askAssistantController } = require("../controllers/assistant.controller");
const { validate } = require("../middlewares/validate.middleware");
const { asyncHandler } = require("../utils/async-handler");

const router = express.Router();

router.post(
  "/chat",
  validate({
    message: { required: true, type: "string", minLength: 1 },
  }),
  asyncHandler(askAssistantController)
);

module.exports = router;
