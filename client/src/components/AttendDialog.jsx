import { useMemo, useState } from "react";
import ImagePicker from "./ImagePicker.jsx";
import NameBadge from "./NameBadge.jsx";
import QRCode from "./QRCode.jsx";
import { CoinArt, TicketArt } from "./ClayArt.jsx";
import { BusyButton, Dialog, ErrorNote } from "./ui.jsx";
import { CheckIcon, ScanIcon } from "./icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useRsvp } from "../context/RsvpContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { paymentRef } from "../data/payment.js";
import { upiIntent } from "../lib/qr.js";
import { eventWhenHeadline, isFree, priceLabel } from "../lib/format.js";

/* ===========================================================================
   Reserve a seat, paying for it if there is something to pay.

   There are three ways through:
     - nothing to pay now: the meetup is free, they have already paid for this
       one, or there is no UPI ID in Settings so they pay at the door
     - pay by UPI: the QR has the amount and reference filled in, and they
       attach a screenshot the organisers check later
     - done: their name badge
   =========================================================================== */
export default function AttendDialog({ event, onClose }) {
  const { user } = useAuth();
  const { settings } = useSite();
  const { hasPaid, confirm } = useRsvp();

  // Worked out once, so the steps don't change under them after they pay.
  const [mustPay] = useState(
    () => !isFree(event.entryFee) && Boolean(settings.upiId) && !hasPaid(event.id),
  );
  const [alreadyPaid] = useState(() => hasPaid(event.id));
  const [reference] = useState(() => paymentRef(event.id));

  const [done, setDone] = useState(false);
  const [screenshot, setScreenshot] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (mustPay && !screenshot) {
      setError("Add a screenshot of your payment first.");
      return;
    }

    setBusy(true);
    setError("");
    const result = await confirm(
      event.id,
      mustPay && {
        payer: { name: user.name, email: user.email },
        payment: { reference },
        paymentProof: { imageDataUrl: screenshot },
      },
    );
    setBusy(false);

    if (result.ok) setDone(true);
    else setError(result.error);
  }

  const [day, time] = eventWhenHeadline(event.id).split(" · ");

  if (done) {
    return (
      <Dialog title="You're going" onClose={onClose}>
        <p className="mt-2 text-[15.5px] leading-relaxed text-muted">
          Here's your badge. Enter via {event.location.gate || "the main gate"}; we
          start on time.
          {mustPay && " We'll check your payment and mark it on your page."}
        </p>
        <div className="pb-3 pt-7">
          <NameBadge
            name={user.name}
            greeting="my name is"
            stub={
              <>
                {day}
                <br />
                {time.split(" to ")[0]}
              </>
            }
          />
        </div>
        <button type="button" onClick={onClose} className="btn btn-lg btn-primary mt-6 w-full">
          Done
        </button>
      </Dialog>
    );
  }

  return (
    <Dialog title={mustPay ? "Pay and reserve" : "Reserve your seat"} onClose={onClose}>
      <p className="mt-1.5 text-[16px] font-semibold text-muted">{day}, 11:00 AM</p>

      {mustPay ? (
        <PayByUpi
          event={event}
          settings={settings}
          reference={reference}
          screenshot={screenshot}
          onScreenshot={(image) => {
            setScreenshot(image);
            setError("");
          }}
          onError={setError}
        />
      ) : (
        <div className="clay-inset mt-5 flex items-center gap-5 rounded-[18px] bg-[#f1f5fd] p-5">
          {isFree(event.entryFee) || alreadyPaid ? (
            <TicketArt className="w-[84px] shrink-0" />
          ) : (
            <CoinArt className="w-[84px] shrink-0" />
          )}
          <p className="text-[16px] leading-[1.6]">
            {isFree(event.entryFee)
              ? "This one is free. Confirm and we'll put a chair out for you."
              : alreadyPaid
                ? "You've already paid for this one, so your seat is yours to take back."
                : `Entry is ${priceLabel(event.entryFee)}. Pay at the door when you arrive.`}
          </p>
        </div>
      )}

      <ErrorNote className="mt-4">{error}</ErrorNote>

      <BusyButton type="button" busy={busy} onClick={submit} className="btn-lg btn-primary mt-6 w-full">
        {mustPay ? "Send screenshot and reserve" : "Reserve my seat"}
      </BusyButton>
    </Dialog>
  );
}

function PayByUpi({ event, settings, reference, screenshot, onScreenshot, onError }) {
  const [copied, setCopied] = useState(false);
  const payee = settings.upiName || "Business 4.0";

  const intent = useMemo(
    () =>
      upiIntent({
        vpa: settings.upiId,
        name: payee,
        amount: event.entryFee,
        note: `Business 4.0 meetup ${event.id}`,
        ref: reference,
      }),
    [settings.upiId, payee, event.entryFee, event.id, reference],
  );

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(settings.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* The ID is on screen, they can still type it. */
    }
  }

  return (
    <>
      <div className="clay-inset mt-5 flex flex-col items-center gap-5 rounded-[18px] bg-[#f1f5fd] p-5 sm:flex-row">
        <div className="clay-sm rounded-[14px] bg-white p-1.5">
          <QRCode
            value={intent}
            title={`Pay ${priceLabel(event.entryFee)} to ${payee}`}
            className="h-[156px] w-[156px] rounded-[12px] text-ink"
          />
        </div>
        <div className="min-w-0 text-center sm:text-left">
          <p className="font-display text-[36px] font-black leading-none tracking-[-0.03em]">
            {priceLabel(event.entryFee)}
          </p>
          <p className="mt-2 text-[15px] text-muted">to {payee}</p>
          <p className="mt-1 break-all text-[15px] font-bold">{settings.upiId}</p>
          <button type="button" onClick={copyUpiId} className="btn btn-sm btn-white mt-3">
            {copied && <CheckIcon className="h-4 w-4 text-accent" />}
            {copied ? "Copied" : "Copy UPI ID"}
          </button>
        </div>
      </div>

      <a href={intent} className="btn btn-white mt-4 w-full sm:hidden">
        <ScanIcon className="h-5 w-5" />
        Open my UPI app
      </a>

      <p className="mt-4 text-[14px] leading-relaxed text-muted">
        Scan with any UPI app. The amount and reference ({reference}) are already
        filled in.
      </p>

      <h3 className="mb-2 mt-5 text-[16px] font-extrabold">Then add your payment screenshot</h3>
      {screenshot ? (
        <div className="clay-inset flex items-center gap-4 rounded-[16px] bg-[#f1f5fd] p-3">
          <img src={screenshot} alt="Your payment screenshot" className="h-20 w-20 rounded-[12px] object-cover" />
          <p className="flex-1 text-[15px] font-semibold">Screenshot added</p>
          <button type="button" onClick={() => onScreenshot("")} className="btn btn-sm btn-white">
            Change
          </button>
        </div>
      ) : (
        <ImagePicker
          label="Payment screenshot"
          onError={onError}
          onAdd={([image]) => onScreenshot(image)}
        />
      )}
    </>
  );
}
