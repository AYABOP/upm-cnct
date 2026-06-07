const { listForParticipant, createForParticipant, markConversationRead } = require("../services/message.service");
const { listForParticipant: listConversationThreads, getParticipants, findOrCreateDirectConversation } = require("../services/conversation.service");
const { notificationService } = require("../services/notification.service");
const { successResponse } = require("../utils/api-response");
const { AppError } = require("../utils/app-error");
const { emitConversationRead, emitMessageCreated } = require("../realtime/socket");
const { Parse } = require("../config/parse-client");
const { ROLES } = require("../config/roles");

function getField(record, fieldName) {
  if (!record) {
    return null;
  }

  if (typeof record.get === "function") {
    return record.get(fieldName);
  }

  return record[fieldName] ?? null;
}

function getDisplayName(user) {
  const firstName = getField(user, "firstName") || "";
  const lastName = getField(user, "lastName") || "";
  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || getField(user, "username") || "Utilisateur";
}

function getContactRoleLabel(user) {
  const role = String(getField(user, "roleCode") || "").trim();
  if (role === ROLES.TEACHER) return "Enseignant";
  if (role === ROLES.STUDENT) return "Etudiant";
  return getField(user, "roleLabel") || role || "Utilisateur";
}

function serializeContact(user) {
  return {
    id: user.id,
    name: getDisplayName(user),
    role: getContactRoleLabel(user),
    subject: getField(user, "specialite") || getField(user, "filiereLabel") || getField(user, "department") || "",
    email: getField(user, "email") || "",
    avatar: getField(user, "avatar") || null,
  };
}

async function serializeThreads(conversations, currentUserId) {
  const result = [];

  for (const conversation of conversations) {
    const participants = await getParticipants(conversation);
    const otherParticipants = participants.filter((participant) => participant.id !== currentUserId);
    const title = getField(conversation, "titre") || otherParticipants.map(getDisplayName).join(", ") || "Conversation";

    result.push({
      id: conversation.id,
      title,
      type: getField(conversation, "type") || "direct",
      updatedAt: conversation.updatedAt,
      participants: participants.map((participant) => ({
        id: participant.id,
        name: getDisplayName(participant),
      })),
    });
  }

  return result;
}

async function serializeMessages(messages, currentUserId) {
  return Promise.all(
    messages.map(async (message) => {
      const conversation = getField(message, "conversation");
      const author = getField(message, "auteur");
      const readByUsers = await message.relation("luPar").query().find({ useMasterKey: true });

      return {
        id: message.id,
        conversationId: conversation?.id || null,
        conversationTitle: getField(conversation, "titre") || "Conversation",
        authorId: author?.id || null,
        authorName: getDisplayName(author),
        text: getField(message, "contenu") || "",
        type: getField(message, "type") || "text",
        createdAt: message.createdAt,
        readBy: readByUsers.map((user) => user.id),
        isOwn: author?.id === currentUserId,
      };
    })
  );
}

async function listMessagesController(req, res) {
  const items = await listForParticipant(req.auth.sub, { limit: 200 });
  const serialized = await serializeMessages(items, req.auth.sub);

  res.json(successResponse({ message: "Messages fetched successfully.", data: serialized }));
}

async function listThreadsController(req, res) {
  const conversations = await listConversationThreads(req.auth.sub, { limit: 100 });
  const items = await serializeThreads(conversations, req.auth.sub);

  res.json(successResponse({ message: "Conversation threads fetched successfully.", data: items }));
}

async function listContactsController(req, res) {
  const query = new Parse.Query(Parse.User);
  query.containedIn("roleCode", [ROLES.STUDENT, ROLES.TEACHER]);
  query.notEqualTo("objectId", req.auth.sub);
  query.ascending("firstName");
  query.limit(200);

  const search = String(req.query.search || "").trim().toLowerCase();
  const users = await query.find({ useMasterKey: true });

  const items = users
    .map(serializeContact)
    .filter((item) => {
      if (!search) return true;
      return `${item.name} ${item.role} ${item.subject} ${item.email}`.toLowerCase().includes(search);
    });

  res.json(successResponse({ message: "Messaging contacts fetched successfully.", data: items }));
}

async function openDirectConversationController(req, res) {
  const participantId = String(req.body.participantId || "").trim();

  if (!participantId) {
    throw new AppError("participantId is required.", 422);
  }

  const conversation = await findOrCreateDirectConversation({
    currentUserId: req.auth.sub,
    participantId,
  });

  const [serialized] = await serializeThreads([conversation], req.auth.sub);
  res.status(201).json(successResponse({ message: "Direct conversation opened successfully.", data: serialized }));
}

async function createMessageController(req, res) {
  const conversationId = String(req.body.conversationId || "").trim();
  const contenu = String(req.body.contenu || req.body.message || "").trim();

  if (!conversationId) {
    throw new AppError("conversationId is required.", 422);
  }

  if (!contenu) {
    throw new AppError("contenu is required.", 422);
  }

  const item = await createForParticipant({
    userId: req.auth.sub,
    conversationId,
    contenu,
    type: req.body.type || "text",
  });

  const [serialized] = await serializeMessages([item], req.auth.sub);
  const conversation = getField(item, "conversation");
  const participants = conversation ? await getParticipants(conversation) : [];

  await Promise.all(
    participants
      .filter((participant) => participant.id !== req.auth.sub)
      .map((participant) =>
        notificationService.create({
          destinataire: Parse.User.createWithoutData(participant.id),
          titre: `Nouveau message de ${serialized.authorName}`,
          message: serialized.type === "image" ? "Vous avez recu une image." : serialized.text,
          type: "message",
          lu: false,
          dateEnvoi: new Date(),
          canal: "in-app",
          metadata: {
            conversationId: serialized.conversationId,
            authorId: serialized.authorId,
            authorName: serialized.authorName,
          },
        })
      )
  );

  emitMessageCreated(item, req.auth.sub);
  res.status(201).json(successResponse({ message: "Message sent successfully.", data: serialized }));
}

async function markConversationReadController(req, res) {
  const conversationId = String(req.body.conversationId || "").trim();

  if (!conversationId) {
    throw new AppError("conversationId is required.", 422);
  }

  await markConversationRead({ userId: req.auth.sub, conversationId });
  emitConversationRead({ conversationId, userId: req.auth.sub });

  res.json(successResponse({ message: "Conversation marked as read.", data: { conversationId } }));
}

module.exports = {
  listMessagesController,
  listThreadsController,
  listContactsController,
  openDirectConversationController,
  createMessageController,
  markConversationReadController,
};
