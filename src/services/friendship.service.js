const { BaseParseService } = require("./base-parse.service");
const { AppError } = require("../utils/app-error");
const { createNotification } = require("./notification.service");

const FRIENDSHIP_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
};

class FriendshipService extends BaseParseService {
  constructor() {
    super("Friendship");
  }

  async sendFriendRequest(requesterId, recipientId) {
    if (requesterId === recipientId) {
      throw new AppError("Cannot send friend request to yourself.", 400);
    }

    // Check if friendship already exists
    const existingQuery = this.buildQuery();
    existingQuery.containedIn("requester", [this.createPointer("_User", requesterId), this.createPointer("_User", recipientId)]);
    existingQuery.containedIn("recipient", [this.createPointer("_User", requesterId), this.createPointer("_User", recipientId)]);
    existingQuery.containedIn("status", [FRIENDSHIP_STATUS.PENDING, FRIENDSHIP_STATUS.ACCEPTED]);
    const existing = await existingQuery.first({ useMasterKey: true });

    if (existing) {
      const status = existing.get("status");
      if (status === FRIENDSHIP_STATUS.ACCEPTED) {
        throw new AppError("You are already friends with this user.", 400);
      }
      if (status === FRIENDSHIP_STATUS.PENDING) {
        throw new AppError("Friend request already pending.", 400);
      }
    }

    // Create new friendship request
    const friendship = await this.create({
      requester: this.createPointer("_User", requesterId),
      recipient: this.createPointer("_User", recipientId),
      status: FRIENDSHIP_STATUS.PENDING,
      requestedAt: new Date(),
    });

    // Create notification for recipient
    await createNotification({
      userId: recipientId,
      title: "Nouvelle demande d'amitié",
      message: "Vous avez reçu une nouvelle demande d'amitié.",
      type: "friend_request",
      metadata: { friendshipId: friendship.id, requesterId },
    });

    return this.sanitizeFriendship(friendship);
  }

  async acceptFriendRequest(userId, friendshipId) {
    const friendship = await this.getById(friendshipId);
    
    if (!friendship) {
      throw new AppError("Friend request not found.", 404);
    }

    const recipientId = friendship.get("recipient").id;
    if (recipientId !== userId) {
      throw new AppError("Not authorized to accept this request.", 403);
    }

    if (friendship.get("status") !== FRIENDSHIP_STATUS.PENDING) {
      throw new AppError("Friend request is no longer pending.", 400);
    }

    friendship.set("status", FRIENDSHIP_STATUS.ACCEPTED);
    friendship.set("acceptedAt", new Date());
    await friendship.save(null, { useMasterKey: true });

    // Notify requester
    const requesterId = friendship.get("requester").id;
    await createNotification({
      userId: requesterId,
      title: "Demande d'amitié acceptée",
      message: "Votre demande d'amitié a été acceptée.",
      type: "friend_accepted",
      metadata: { friendshipId: friendship.id, recipientId: userId },
    });

    return this.sanitizeFriendship(friendship);
  }

  async rejectFriendRequest(userId, friendshipId) {
    const friendship = await this.getById(friendshipId);
    
    if (!friendship) {
      throw new AppError("Friend request not found.", 404);
    }

    const recipientId = friendship.get("recipient").id;
    if (recipientId !== userId) {
      throw new AppError("Not authorized to reject this request.", 403);
    }

    friendship.set("status", FRIENDSHIP_STATUS.REJECTED);
    friendship.set("rejectedAt", new Date());
    await friendship.save(null, { useMasterKey: true });

    return this.sanitizeFriendship(friendship);
  }

  async cancelFriendRequest(userId, friendshipId) {
    const friendship = await this.getById(friendshipId);
    
    if (!friendship) {
      throw new AppError("Friend request not found.", 404);
    }

    const requesterId = friendship.get("requester").id;
    if (requesterId !== userId) {
      throw new AppError("Not authorized to cancel this request.", 403);
    }

    if (friendship.get("status") !== FRIENDSHIP_STATUS.PENDING) {
      throw new AppError("Can only cancel pending requests.", 400);
    }

    friendship.set("status", FRIENDSHIP_STATUS.CANCELLED);
    await friendship.save(null, { useMasterKey: true });

    return this.sanitizeFriendship(friendship);
  }

  async getUserFriends(userId) {
    const query1 = this.buildQuery();
    query1.equalTo("requester", this.createPointer("_User", userId));
    query1.equalTo("status", FRIENDSHIP_STATUS.ACCEPTED);

    const query2 = this.buildQuery();
    query2.equalTo("recipient", this.createPointer("_User", userId));
    query2.equalTo("status", FRIENDSHIP_STATUS.ACCEPTED);

    const mainQuery = Parse.Query.or(query1, query2);
    mainQuery.include("requester");
    mainQuery.include("recipient");
    mainQuery.descending("acceptedAt");

    const friendships = await mainQuery.find({ useMasterKey: true });

    return friendships.map(f => {
      const isRequester = f.get("requester").id === userId;
      const friend = isRequester ? f.get("recipient") : f.get("requester");
      return {
        friendshipId: f.id,
        friend: this.sanitizeUser(friend),
        acceptedAt: f.get("acceptedAt"),
      };
    });
  }

  async getPendingRequests(userId) {
    // Received requests
    const receivedQuery = this.buildQuery();
    receivedQuery.equalTo("recipient", this.createPointer("_User", userId));
    receivedQuery.equalTo("status", FRIENDSHIP_STATUS.PENDING);
    receivedQuery.include("requester");
    receivedQuery.descending("requestedAt");

    // Sent requests
    const sentQuery = this.buildQuery();
    sentQuery.equalTo("requester", this.createPointer("_User", userId));
    sentQuery.equalTo("status", FRIENDSHIP_STATUS.PENDING);
    sentQuery.include("recipient");
    sentQuery.descending("requestedAt");

    const [received, sent] = await Promise.all([
      receivedQuery.find({ useMasterKey: true }),
      sentQuery.find({ useMasterKey: true }),
    ]);

    return {
      received: received.map(f => ({
        friendshipId: f.id,
        requester: this.sanitizeUser(f.get("requester")),
        requestedAt: f.get("requestedAt"),
      })),
      sent: sent.map(f => ({
        friendshipId: f.id,
        recipient: this.sanitizeUser(f.get("recipient")),
        requestedAt: f.get("requestedAt"),
      })),
    };
  }

  async removeFriend(userId, friendshipId) {
    const friendship = await this.getById(friendshipId);
    
    if (!friendship) {
      throw new AppError("Friendship not found.", 404);
    }

    const requesterId = friendship.get("requester").id;
    const recipientId = friendship.get("recipient").id;

    if (requesterId !== userId && recipientId !== userId) {
      throw new AppError("Not authorized to remove this friendship.", 403);
    }

    await friendship.destroy({ useMasterKey: true });
    return true;
  }

  sanitizeFriendship(friendship) {
    return {
      id: friendship.id,
      requesterId: friendship.get("requester")?.id,
      recipientId: friendship.get("recipient")?.id,
      status: friendship.get("status"),
      requestedAt: friendship.get("requestedAt"),
      acceptedAt: friendship.get("acceptedAt"),
      rejectedAt: friendship.get("rejectedAt"),
    };
  }

  sanitizeUser(user) {
    if (!user) return null;
    return {
      id: user.id,
      firstName: user.get("firstName"),
      lastName: user.get("lastName"),
      email: user.get("email"),
      username: user.get("username"),
      roleCode: user.get("roleCode"),
      matricule: user.get("matricule"),
      niveau: user.get("niveau"),
      filiereLabel: user.get("filiereLabel"),
    };
  }

  createPointer(className, objectId) {
    const pointer = new Parse.Object(className);
    pointer.id = objectId;
    return pointer;
  }
}

const friendshipService = new FriendshipService();

module.exports = {
  friendshipService,
  sendFriendRequest: (a, b) => friendshipService.sendFriendRequest(a, b),
  acceptFriendRequest: (a, b) => friendshipService.acceptFriendRequest(a, b),
  rejectFriendRequest: (a, b) => friendshipService.rejectFriendRequest(a, b),
  cancelFriendRequest: (a, b) => friendshipService.cancelFriendRequest(a, b),
  getUserFriends: (a) => friendshipService.getUserFriends(a),
  getPendingRequests: (a) => friendshipService.getPendingRequests(a),
  removeFriend: (a, b) => friendshipService.removeFriend(a, b),
  FRIENDSHIP_STATUS,
};
