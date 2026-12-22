import { api } from "./client.js";

export async function getComments(eventId) {
  const data = await api.get(`/events/${eventId}/comments`);
  return data.comments;
}

export function addComment(eventId, body) {
  return api.post(`/events/${eventId}/comments`, { body });
}

export function deleteComment(commentId) {
  return api.delete(`/comments/${commentId}`);
}
