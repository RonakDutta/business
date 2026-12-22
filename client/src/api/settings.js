import { api } from "./client.js";

export async function getSettings() {
  const data = await api.get("/settings");
  return data.settings;
}

export async function updateSettings(fields) {
  const data = await api.patch("/settings", fields);
  return data.settings;
}
