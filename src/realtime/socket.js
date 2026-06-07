const { Server } = require("socket.io");
const { verifyAccessToken } = require("../utils/jwt");
const { isDevToken, authenticateDevToken } = require("../utils/dev-auth");
const { assertParticipant, getParticipants } = require("../services/conversation.service");
const { messageService } = require("../services/message.service");

let io = null;

async function getSocketUser(socket) {
  const authToken = socket.handshake.auth?.token;
  const bearerToken = socket.handshake.headers?.authorization;
  const queryToken = socket.handshake.query?.token;
  const token = authToken || (typeof bearerToken === "string" ? bearerToken.replace("Bearer ", "") : queryToken);

  if (!token) {
    const error = new Error("Authentication token is required.");
    error.data = { statusCode: 401 };
    throw error;
  }

  if (isDevToken(token)) {
    return authenticateDevToken(String(token).trim());
  }

  return verifyAccessToken(String(token).trim());
}

async function serializeMessage(message, currentUserId = null) {
  const conversation = message.get("conversation");
  const author = message.get("auteur");
  const luPar = await message.relation("luPar").query().find({ useMasterKey: true });

  return {
    id: message.id,
    conversationId: conversation?.id || null,
    conversationTitle: conversation?.get?.("titre") || "Conversation",
    authorId: author?.id || null,
    authorName:
      `${author?.get?.("firstName") || ""} ${author?.get?.("lastName") || ""}`.trim() ||
      author?.get?.("username") ||
      "Utilisateur",
    text: message.get("contenu") || "",
    type: message.get("type") || "text",
    createdAt: message.createdAt,
    readBy: luPar.map((user) => user.id),
    isOwn: currentUserId ? author?.id === currentUserId : false,
  };
}

function initializeSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use(async (socket, next) => {
    try {
      socket.user = await getSocketUser(socket);
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.user.sub}`);

    socket.on("conversation:join", async ({ conversationId }) => {
      if (!conversationId) {
        return;
      }

      try {
        await assertParticipant(conversationId, socket.user.sub);
        socket.join(`conversation:${conversationId}`);
      } catch {
        socket.emit("conversation:error", { conversationId, message: "Acces refuse a cette conversation." });
      }
    });
  });

  return io;
}

async function emitMessageCreated(message, senderId) {
  if (!io) {
    return;
  }

  const hydrated = await messageService.getById(message.id);
  const conversation = hydrated.get("conversation");
  const participants = await getParticipants(conversation);
  const payload = await serializeMessage(hydrated, senderId);

  participants.forEach((participant) => {
    io.to(`user:${participant.id}`).emit("message:new", {
      ...payload,
      isOwn: participant.id === payload.authorId,
    });
  });
}

function emitConversationRead({ conversationId, userId }) {
  if (!io) {
    return;
  }

  io.to(`conversation:${conversationId}`).emit("conversation:read", {
    conversationId,
    userId,
    readAt: new Date().toISOString(),
  });
}

module.exports = {
  initializeSocket,
  emitMessageCreated,
  emitConversationRead,
};
