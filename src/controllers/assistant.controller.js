const { askAssistant } = require("../services/assistant.service");
const { successResponse } = require("../utils/api-response");

async function askAssistantController(req, res) {
  const result = await askAssistant({
    message: req.body.message,
    history: req.body.history,
  });

  res.json(
    successResponse({
      message: "Assistant response generated successfully.",
      data: result,
    })
  );
}

module.exports = {
  askAssistantController,
};
