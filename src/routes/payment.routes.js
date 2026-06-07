const express = require("express");
const { listPaymentsController, createPaymentController } = require("../controllers/payment.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { asyncHandler } = require("../utils/async-handler");
const { ROLES } = require("../config/roles");

const router = express.Router();

router.use(authenticate);
router.get("/", authorize([ROLES.STUDENT, ROLES.ADMIN_SCOLARITE, ROLES.SUPER_ADMIN]), asyncHandler(listPaymentsController));
router.post("/pay", authorize([ROLES.STUDENT]), asyncHandler(createPaymentController));

module.exports = router;
