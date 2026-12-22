import { createContext, useContext, useEffect, useState } from "react";
import { useEvents } from "./EventsContext.jsx";
import { useAuth } from "./AuthContext.jsx";
import { eventsApi, paymentsApi, rsvpsApi } from "../api";
import { dataUrlToBlob } from "../lib/image.js";

const RsvpContext = createContext(null);

export function RsvpProvider({ children }) {
  const { getEventById, reloadEvents } = useEvents();
  const { user } = useAuth();
  const [rsvps, setRsvps] = useState([]);
  const [paidDates, setPaidDates] = useState([]);
  const [ready, setReady] = useState(false);
  const userId = user?.id;

  // Load the events this member has already joined.
  useEffect(() => {
    setRsvps([]);
    setPaidDates([]);
    setReady(false);
    if (userId) loadRsvps();
  }, [userId]);

  async function loadRsvps() {
    try {
      const mine = await rsvpsApi.getMyRsvps();
      setRsvps(mine.rsvps);
      setPaidDates(mine.paidDates);
    } catch (error) {
      console.error("Could not load your RSVPs:", error.message);
    }
    setReady(true);
  }

  function isGoing(eventId) {
    return rsvps.some((rsvp) => rsvp.event_date === eventId);
  }

  // Paid before and gave up the seat? They can take it back for free.
  function hasPaid(eventId) {
    return paidDates.includes(eventId);
  }

  // "pending", "verified", "rejected", or null if they pay at the door.
  function paymentStatus(eventId) {
    return rsvps.find((rsvp) => rsvp.event_date === eventId)?.payment_status || null;
  }

  // Called from the payment dialog. Uploads the payment screenshot first,
  // then books the seat, so we never book a seat with no proof of payment.
  async function confirm(eventId, submission) {
    const event = getEventById(eventId);
    if (!event) return { ok: false, error: "That event no longer exists." };

    const paymentRef = submission?.payment?.reference;
    const screenshot = submission?.paymentProof?.imageDataUrl;

    try {
      if (screenshot) {
        await paymentsApi.submitPayment({
          proof: dataUrlToBlob(screenshot),
          eventId: event.serverId,
          payerName: submission.payer.name,
          payerEmail: submission.payer.email,
          paymentRef,
        });
      }

      await eventsApi.joinEvent(event.serverId, paymentRef);
      await Promise.all([loadRsvps(), reloadEvents()]);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  async function cancel(eventId) {
    const event = getEventById(eventId);
    if (!event) return { ok: false, error: "That event no longer exists." };

    try {
      await eventsApi.leaveEvent(event.serverId);
      await Promise.all([loadRsvps(), reloadEvents()]);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  return (
    <RsvpContext.Provider value={{ rsvps, ready, isGoing, hasPaid, paymentStatus, confirm, cancel }}>
      {children}
    </RsvpContext.Provider>
  );
}

export function useRsvp() {
  return useContext(RsvpContext);
}
