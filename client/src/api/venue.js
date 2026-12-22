import { api } from "./client.js";

export async function getVenue() {
  const data = await api.get("/venue");
  return data.venue;
}

export function updateVenue(venueId, fields) {
  return api.patch(`/venue/${venueId}`, fields);
}
