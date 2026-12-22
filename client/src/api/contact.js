import { api } from "./client.js";

export function sendMessage(name, email, topic, message) {
  return api.post("/contact", { name, email, topic, message });
}

export async function getMessages() {
  const data = await api.get("/contact");
  return data.messages;
}

export function setMessageHandled(messageId, handled) {
  return api.patch(`/contact/${messageId}`, { handled });
}
