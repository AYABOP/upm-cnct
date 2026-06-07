const {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  cancelFriendRequest,
  getUserFriends,
  getPendingRequests,
  removeFriend,
} = require("../services/friendship.service");
const { successResponse } = require("../utils/api-response");

async function sendFriendRequestController(req, res) {
  const result = await sendFriendRequest(req.auth.sub, req.params.userId);
  res.status(201).json(successResponse({ message: "Friend request sent successfully.", data: result }));
}

async function acceptFriendRequestController(req, res) {
  const result = await acceptFriendRequest(req.auth.sub, req.params.friendshipId);
  res.json(successResponse({ message: "Friend request accepted.", data: result }));
}

async function rejectFriendRequestController(req, res) {
  const result = await rejectFriendRequest(req.auth.sub, req.params.friendshipId);
  res.json(successResponse({ message: "Friend request rejected.", data: result }));
}

async function cancelFriendRequestController(req, res) {
  const result = await cancelFriendRequest(req.auth.sub, req.params.friendshipId);
  res.json(successResponse({ message: "Friend request cancelled.", data: result }));
}

async function getFriendshipsController(req, res) {
  const result = await getUserFriends(req.auth.sub);
  res.json(successResponse({ message: "Friends retrieved successfully.", data: result }));
}

async function getPendingRequestsController(req, res) {
  const result = await getPendingRequests(req.auth.sub);
  res.json(successResponse({ message: "Pending requests retrieved successfully.", data: result }));
}

async function removeFriendController(req, res) {
  await removeFriend(req.auth.sub, req.params.friendshipId);
  res.json(successResponse({ message: "Friend removed successfully." }));
}

module.exports = {
  sendFriendRequestController,
  acceptFriendRequestController,
  rejectFriendRequestController,
  cancelFriendRequestController,
  getFriendshipsController,
  getPendingRequestsController,
  removeFriendController,
};
