const express = require("express");
const {
  listMessagesController,
  listThreadsController,
  listContactsController,
  openDirectConversationController,
  createMessageController,
  markConversationReadController,
} = require("../controllers/message.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { AUTH_ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate, authorize(AUTH_ROLES));
router.get("/threads", asyncHandler(listThreadsController));
router.get("/contacts", asyncHandler(listContactsController));
router.get("/", asyncHandler(listMessagesController));
router.post("/conversations/direct", asyncHandler(openDirectConversationController));
router.post("/", asyncHandler(createMessageController));
router.post("/read", asyncHandler(markConversationReadController));

module.exports = router;
