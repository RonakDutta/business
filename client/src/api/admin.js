import { api } from "./client.js";

export async function getOverview() {
  const data = await api.get("/admin/overview");
  return data.overview;
}

export async function getMembers() {
  const data = await api.get("/admin/members");
  return data.members;
}
