const { Parse } = require("../config/parse-client");
const { announcementService } = require("../services/announcement.service");
const { CLASSES } = require("../config/classes");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");

function getUserPointer(userId) {
  return Parse.Object.extend(CLASSES.USER).createWithoutData(userId);
}

async function listAnnouncementsController(req, res) {
  const statusFilter = String(req.query.status || "").trim().toLowerCase();
  const items = await announcementService.list({ limit: 100 });
  const filtered = statusFilter
    ? items.filter((item) => String(item.get("statut") || "").toLowerCase() === statusFilter)
    : items;

  res.json(successResponse({ message: "Announcements fetched successfully.", data: filtered }));
}

async function createAnnouncementController(req, res) {
  const titre = String(req.body.title || req.body.titre || "").trim();
  const description = String(req.body.content || req.body.description || "").trim();

  if (!titre) {
    throw new AppError("title is required.", 422);
  }

  if (!description) {
    throw new AppError("content is required.", 422);
  }

  const item = await announcementService.create({
    titre,
    description,
    categorie: req.body.target || "Tous",
    auteur: getUserPointer(req.auth.sub),
    statut: req.body.status || "brouillon",
    moderee: req.body.status === "publiee",
    piecesJointes: req.body.attachments || [],
    priority: req.body.priority || "normale",
  });

  res.status(201).json(successResponse({ message: "Announcement created successfully.", data: item }));
}

async function updateAnnouncementController(req, res) {
  const payload = {};

  if (req.body.title !== undefined || req.body.titre !== undefined) {
    payload.titre = String(req.body.title ?? req.body.titre).trim();
  }

  if (req.body.content !== undefined || req.body.description !== undefined) {
    payload.description = String(req.body.content ?? req.body.description).trim();
  }

  if (req.body.target !== undefined || req.body.categorie !== undefined) {
    payload.categorie = String(req.body.target ?? req.body.categorie).trim();
  }

  if (req.body.status !== undefined || req.body.statut !== undefined) {
    payload.statut = String(req.body.status ?? req.body.statut).trim();
    payload.moderee = payload.statut === "publiee";
  }

  if (req.body.priority !== undefined) {
    payload.priority = String(req.body.priority).trim();
  }

  const item = await announcementService.update(req.params.id, payload);
  res.json(successResponse({ message: "Announcement updated successfully.", data: item }));
}

module.exports = {
  listAnnouncementsController,
  createAnnouncementController,
  updateAnnouncementController,
};
