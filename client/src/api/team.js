import { api, buildRequestBody } from "./client.js";

export async function getTeam() {
  const data = await api.get("/team");
  return data.team;
}

export function addMember(fields) {
  return api.post("/team", buildRequestBody(fields));
}

export function updateMember(memberId, fields) {
  return api.patch(`/team/${memberId}`, buildRequestBody(fields));
}

export function deleteMember(memberId) {
  return api.delete(`/team/${memberId}`);
}
