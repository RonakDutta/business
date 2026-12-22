import { api } from "./client.js";

// The events the signed-in member has said they are coming to,
// and the ones they have already paid for.
export async function getMyRsvps() {
  const data = await api.get("/rsvps/me");
  return { rsvps: data.rsvps, paidDates: data.paidDates || [] };
}
