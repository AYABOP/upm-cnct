const { requestService } = require("../services/request.service");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");
const { successResponse } = require("../utils/api-response");

async function listRequestsController(req, res) {
  const items = await requestService.list({ limit: 200 });
  res.json(successResponse({ message: "Requests fetched successfully.", data: items }));
}

async function listStudentRequestsController(req, res) {
  const filters = {
    demandeur: { pointerClass: CLASSES.USER, objectId: req.auth.sub },
  };
  const items = await requestService.list({ filters, limit: 100 });
  res.json(successResponse({ message: "Student requests fetched successfully.", data: items }));
}

async function createRequestController(req, res) {
  const item = await requestService.create(req.body);
  res.status(201).json(successResponse({ message: "Request created successfully.", data: item }));
}

async function updateRequestController(req, res) {
  const payload = {};

  if (req.body.status !== undefined || req.body.statut !== undefined) {
    payload.statut = String(req.body.status ?? req.body.statut).trim();
  }

  if (req.body.priority !== undefined || req.body.priorite !== undefined) {
    payload.priorite = String(req.body.priority ?? req.body.priorite).trim();
  }

  if (req.body.description !== undefined) {
    payload.description = String(req.body.description).trim();
  }

  const item = await requestService.update(req.params.id, payload);
  res.json(successResponse({ message: "Request updated successfully.", data: item }));
}

module.exports = {
  listRequestsController,
  listStudentRequestsController,
  createRequestController,
  updateRequestController,
};
