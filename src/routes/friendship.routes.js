const express = require("express");
const {
  sendFriendRequestController,
  acceptFriendRequestController,
  rejectFriendRequestController,
  cancelFriendRequestController,
  getFriendshipsController,
  getPendingRequestsController,
  removeFriendController,
} = require("../controllers/friendship.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { asyncHandler } = require("../utils/async-handler");

const router = express.Router();

router.use(authenticate);

// Envoyer une demande d'amitié
router.post("/request/:userId", asyncHandler(sendFriendRequestController));

// Accepter une demande d'amitié
router.post("/accept/:friendshipId", asyncHandler(acceptFriendRequestController));

// Refuser une demande d'amitié
router.post("/reject/:friendshipId", asyncHandler(rejectFriendRequestController));

// Annuler une demande envoyée
router.delete("/cancel/:friendshipId", asyncHandler(cancelFriendRequestController));

// Récupérer la liste des amis
router.get("/friends", asyncHandler(getFriendshipsController));

// Récupérer les demandes en attente
router.get("/pending", asyncHandler(getPendingRequestsController));

// Supprimer un ami
router.delete("/friends/:friendshipId", asyncHandler(removeFriendController));

module.exports = router;
