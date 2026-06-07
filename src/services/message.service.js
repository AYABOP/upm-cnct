const { BaseParseService } = require("./base-parse.service");
const { Parse, initializeParseClient } = require("../config/parse-client");
const messageModel = require("../models/message.model");
const { CLASSES } = require("../config/classes");
const { listForParticipant: listParticipantConversations, assertParticipant } = require("./conversation.service");

const messageService = new BaseParseService(messageModel.className, messageModel.defaultIncludes);

initializeParseClient();

function getUserPointer(userId) {
  return Parse.Object.extend(CLASSES.USER).createWithoutData(userId);
}

async function listForParticipant(userId, { limit = 200 } = {}) {
  const conversations = await listParticipantConversations(userId, { limit: 100 });

  if (!conversations.length) {
    return [];
  }

  const query = new Parse.Query(messageModel.className);

  for (const includeField of messageModel.defaultIncludes) {
    query.include(includeField);
  }

  query.containedIn("conversation", conversations);
  query.limit(Number(limit));
  query.ascending("createdAt");

  return query.find({ useMasterKey: true });
}

async function createForParticipant({ userId, conversationId, contenu, type = "text" }) {
  const conversation = await assertParticipant(conversationId, userId);

  const item = await messageService.create({
    conversation,
    auteur: getUserPointer(userId),
    contenu,
    type,
  });

  item.relation("luPar").add(getUserPointer(userId));
  await item.save(null, { useMasterKey: true });

  conversation.set("dernierMessageAt", new Date());
  await conversation.save(null, { useMasterKey: true });

  return messageService.getById(item.id);
}

async function markConversationRead({ userId, conversationId }) {
  await assertParticipant(conversationId, userId);

  const query = new Parse.Query(messageModel.className);
  query.equalTo("conversation", Parse.Object.extend(CLASSES.CONVERSATION).createWithoutData(conversationId));
  query.limit(200);

  const messages = await query.find({ useMasterKey: true });
  const userPointer = getUserPointer(userId);

  await Promise.all(
    messages.map(async (message) => {
      message.relation("luPar").add(userPointer);
      await message.save(null, { useMasterKey: true });
    })
  );

  return true;
}

module.exports = {
  messageService,
  listForParticipant,
  createForParticipant,
  markConversationRead,
};
