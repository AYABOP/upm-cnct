import { api } from "./api";

export async function fetchConversationThreads(token) {
  return api.get("/messages/threads", token);
}

export async function fetchMessageContacts(token, search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return api.get(`/messages/contacts${query}`, token);
}

export async function fetchConversationMessages(token) {
  return api.get("/messages", token);
}

export async function openDirectConversation(token, participantId) {
  const response = await api.post("/messages/conversations/direct", { participantId }, token);
  return response?.data ?? null;
}

export async function sendConversationMessage(token, payload) {
  const response = await api.post("/messages", payload, token);
  return response?.data ?? null;
}

export async function markConversationRead(token, conversationId) {
  const response = await api.post("/messages/read", { conversationId }, token);
  return response?.data ?? null;
}
