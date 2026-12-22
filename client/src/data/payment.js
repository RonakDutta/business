/* The UPI ID people pay to is set in the organiser console, under Settings.
   Until there is one, the site takes RSVPs and asks people to pay at the door. */

/**
 * A per-attempt reference the organisers can match against their bank
 * statement. UPI allows letters and digits only, up to 35 characters.
 */
export function paymentRef(eventId) {
  const compact = String(eventId).replace(/-/g, "");
  const salt = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `B4${compact}${salt}`;
}
