import { api } from "./client.js";

export function subscribe(email) {
  return api.post("/subscribers", { email });
}

export async function getSubscribers() {
  const data = await api.get("/subscribers");
  return data.subscribers;
}
