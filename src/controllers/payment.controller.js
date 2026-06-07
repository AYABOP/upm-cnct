const { paymentService } = require("../services/payment.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

async function listPaymentsController(req, res) {
  const filters =
    req.auth.role === ROLES.STUDENT
      ? {
          etudiant: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
        }
      : {};

  const items = await paymentService.list({ filters, limit: 100 });
  const search = String(req.query.search || "").trim().toLowerCase();
  const status = String(req.query.status || "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    const student = item.get("etudiant");
    const fullName = `${student?.get?.("firstName") || ""} ${student?.get?.("lastName") || ""}`.trim().toLowerCase();
    const reference = String(item.get("reference") || "").toLowerCase();
    const paymentStatus = String(item.get("statut") || "").toLowerCase();

    const matchesSearch = !search || fullName.includes(search) || reference.includes(search);
    const matchesStatus = !status || paymentStatus === status;

    return matchesSearch && matchesStatus;
  });

  res.json(successResponse({ message: "Payments fetched successfully.", data: filtered }));
}

async function createPaymentController(req, res) {
  const { montant, mode, reference, echeanceId } = req.body;

  if (!montant || !mode) {
    throw new AppError("Montant et mode de paiement sont requis", 422);
  }

  const payload = {
    montant: Number(montant),
    mode: String(mode).trim(),
    statut: "Payé",
    datePaiement: new Date(),
    etudiant: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
    reference: reference || `PAY-${Date.now()}`,
  };

  if (echeanceId) {
    payload.echeance = { pointerClass: CLASSES.ECHEANCE, objectId: echeanceId };
  }

  const item = await paymentService.create(payload);
  res.status(201).json(successResponse({ message: "Payment created successfully.", data: item }));
}

module.exports = {
  listPaymentsController,
  createPaymentController,
};
