const { BaseParseService } = require("./base-parse.service");
const { Parse, initializeParseClient } = require("../config/parse-client");
const { CLASSES } = require("../config/classes");
const { ROLES } = require("../config/roles");

const conversationService = new BaseParseService(CLASSES.CONVERSATION);

initializeParseClient();

function getUserPointer(userId) {
  return Parse.Object.extend(CLASSES.USER).createWithoutData(userId);
}

async function listForParticipant(userId, { limit = 50 } = {}) {
  const query = new Parse.Query(CLASSES.CONVERSATION);
  query.limit(Number(limit) * 2);
  query.descending("dernierMessageAt");

  const conversations = await query.find({ useMasterKey: true });
  const result = [];

  for (const conversation of conversations) {
    const participants = await getParticipants(conversation);
    if (participants.some((item) => item.id === userId)) {
      result.push(conversation);
    }
    if (result.length >= Number(limit)) {
      break;
    }
  }

  return result;
}

async function getParticipants(conversation) {
  return conversation.relation("participants").query().find({ useMasterKey: true });
}

async function assertParticipant(conversationId, userId) {
  const conversation = await conversationService.getById(conversationId);
  const participants = await getParticipants(conversation);
  const isParticipant = participants.some((item) => item.id === userId);

  if (!isParticipant) {
    const error = new Error("Conversation access denied.");
    error.statusCode = 403;
    throw error;
  }

  return conversation;
}

async function findDirectConversationBetween(userAId, userBId) {
  const query = new Parse.Query(CLASSES.CONVERSATION);
  query.equalTo("type", "direct");
  query.descending("dernierMessageAt");
  query.limit(200);

  const conversations = await query.find({ useMasterKey: true });

  for (const conversation of conversations) {
    const participants = await getParticipants(conversation);
    const participantIds = participants.map((item) => item.id).sort();
    const expectedIds = [userAId, userBId].filter(Boolean).sort();

    if (
      participantIds.length === expectedIds.length
      && participantIds.every((item, index) => item === expectedIds[index])
    ) {
      return conversation;
    }
  }

  return null;
}

async function createDirectConversation({ currentUserId, participantId, title = "" }) {
  const conversation = await conversationService.create({
    type: "direct",
    titre: String(title || "").trim(),
    dernierMessageAt: new Date(),
  });

  const participantsRelation = conversation.relation("participants");
  participantsRelation.add(getUserPointer(currentUserId));
  participantsRelation.add(getUserPointer(participantId));
  await conversation.save(null, { useMasterKey: true });

  return conversationService.getById(conversation.id);
}

async function findOrCreateDirectConversation({ currentUserId, participantId }) {
  if (!currentUserId || !participantId) {
    const error = new Error("Both participants are required.");
    error.statusCode = 422;
    throw error;
  }

  if (currentUserId === participantId) {
    const error = new Error("Cannot create a conversation with yourself.");
    error.statusCode = 422;
    throw error;
  }

  const userQuery = new Parse.Query(CLASSES.USER);
  const participant = await userQuery.get(participantId, { useMasterKey: true });
  const participantRole = String(participant.get("roleCode") || "").trim();

  if (![ROLES.STUDENT, ROLES.TEACHER].includes(participantRole)) {
    const error = new Error("Invalid messaging participant.");
    error.statusCode = 422;
    throw error;
  }

  const existing = await findDirectConversationBetween(currentUserId, participantId);
  if (existing) {
    return existing;
  }

  return createDirectConversation({ currentUserId, participantId });
}

module.exports = {
  conversationService,
  listForParticipant,
  getParticipants,
  assertParticipant,
  findOrCreateDirectConversation,
};
