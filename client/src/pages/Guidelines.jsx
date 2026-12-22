import { Link } from "react-router-dom";
import { CalendarArt, ChatArt, CompassArt, MugArt, TicketArt } from "../components/ClayArt.jsx";
import { Heading, PageHeader } from "../components/ui.jsx";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  MapPinIcon,
  TicketIcon,
} from "../components/icons.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { dateParts, priceLabel } from "../lib/format.js";

/* ===========================================================================
   The wording here is the organising team's. It's a first draft written from
   what's on the meetup listing: rewrite it in your own words.
   =========================================================================== */

// `gate` and `upi` come from Settings, so the page is right when they change.
const phases = (gate, upi) => [
  {
    id: "before",
    title: "Before you come",
    Art: TicketArt,
    tone: "clay-peach",
    lede: "Ten minutes of admin that saves everyone an awkward start.",
    points: [
      "Reserve on this site or on Meetup so we know how many chairs to put out. The room is a real room, it fills up.",
      upi
        ? "Pay the entry fee by UPI when you reserve and keep your payment reference handy."
        : "Bring the entry fee with you. You pay at the door.",
      "Come a few minutes early. We start at 11:00 and the intros go first.",
      `Enter via ${gate}. The helpline is for finding the gate on the day, not for questions about the meetup.`,
    ],
  },
  {
    id: "in-the-room",
    title: "In the room",
    Art: ChatArt,
    tone: "clay-sky",
    lede: "Two hours. No badges, no breakouts, nobody reading slides at you.",
    points: [
      "Everyone introduces themselves, name, what you're building, what you're stuck on. Keep it under a minute.",
      "Conversations, not pitches. If someone wants what you sell, they'll ask you afterwards.",
      "Listen more than you talk. The best sessions are the ones where the quietest person says something nobody expected.",
      "Photos get taken. Tell an organiser if you'd rather stay out of them and we'll work around you.",
    ],
  },
  {
    id: "after",
    title: "After",
    Art: MugArt,
    tone: "clay-mint",
    lede: "The part most people say was worth the trip.",
    points: [
      "Conversations usually overflow past 1:00 PM. Keep a couple of hours spare if you can.",
      "Photos go up in the gallery within a few days.",
      "Can't make the next one? Give up your seat on the event page so it goes to someone else.",
      "We're back in two weeks, same place, same time. See you there.",
    ],
  },
];

const DO = [
  "Follow up with people you met, it's the whole point",
  "Ask questions in the room, not just in the corridor after",
  "Tell us if something in the session didn't work",
  "Bring someone who'd get something out of it",
];

const DONT = [
  "Pitch from the floor or work the room selling",
  "Add everyone to a mailing list you started on the way home",
  "Record or stream the session without asking first",
  "Leave litter, it's a public park and we'd like to stay welcome",
];

function Rules({ title, rules, allowed }) {
  return (
    <div className={`clay h-full rounded-[22px] p-6 sm:p-8 ${allowed ? "clay-mint" : "clay-rose"}`}>
      <h3 className="text-[23px] font-black tracking-[-0.02em]">{title}</h3>
      <ul className="mt-5 flex flex-col gap-4">
        {rules.map((rule) => (
          <li key={rule} className="flex gap-3.5">
            <span
              className={`clay-sm clay-white mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                allowed ? "text-[#158355]" : "text-[#c22a52]"
              }`}
            >
              {allowed ? <CheckIcon className="h-3.5 w-3.5" /> : <CloseIcon className="h-3.5 w-3.5" />}
            </span>
            <span className="text-[16px] leading-[1.6]">{rule}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Guidelines() {
  const { nextEvent, expectedDate } = useEvents();
  const { venue, settings } = useSite();
  usePageTitle("Guidelines");

  const fee = nextEvent ? nextEvent.entryFee : settings.defaultFee;
  const facts = [
    { Icon: CalendarIcon, text: "Every second Saturday" },
    { Icon: ClockIcon, text: "11 AM to 1 PM" },
    { Icon: TicketIcon, text: `${priceLabel(fee)} entry` },
    { Icon: MapPinIcon, text: venue.gate },
  ];

  const date = nextEvent?.id || expectedDate;
  const next = date && dateParts(date);

  return (
    <div className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title="How a meetup actually runs" art={CompassArt}>
        Two hours, every two weeks, same room. Read this once and you'll walk in
        like a regular.
      </PageHeader>

      <ul className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {facts.map(({ Icon, text }) => (
          <li key={text} className="clay clay-white flex flex-col items-start gap-3 rounded-card p-5 sm:flex-row sm:items-center">
            <span className="clay-sm clay-sky grid h-12 w-12 shrink-0 place-items-center rounded-[12px] text-accent">
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-display text-[16.5px] font-extrabold leading-snug">{text}</span>
          </li>
        ))}
      </ul>

      <div className="mt-14 flex flex-col gap-7">
        {phases(venue.gate, settings.upiId).map(({ id, title, lede, points, Art, tone }) => (
          <section key={id} id={id} className="reveal scroll-mt-28">
            <div className="clay clay-white grid gap-7 rounded-[22px] p-4 sm:rounded-panel sm:p-5 lg:grid-cols-[320px_1fr]">
              <div className={`clay-sm flex items-center gap-5 rounded-[18px] p-6 lg:flex-col lg:items-start lg:justify-between lg:p-7 ${tone}`}>
                <Art className="w-[64px] shrink-0 lg:w-[84px]" />
                <div>
                  <h2 className="text-[26px] font-black leading-tight tracking-[-0.02em] sm:text-[30px]">{title}</h2>
                  <p className="mt-1.5 text-[15.5px] leading-[1.6] text-[#3c4668]">{lede}</p>
                </div>
              </div>
              <ul className="flex flex-col justify-center gap-5 px-3 pb-4 sm:px-5 lg:py-6">
                {points.map((point) => (
                  <li key={point} className="flex gap-3.5">
                    <span aria-hidden="true" className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#dbe6ff] text-accent">
                      <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[16.5px] leading-[1.65] text-muted">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section id="house-rules" className="mt-20 scroll-mt-28">
        <Heading className="reveal">House rules</Heading>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="reveal">
            <Rules title="Please do" rules={DO} allowed />
          </div>
          <div className="reveal" data-delay="0.08">
            <Rules title="Please don't" rules={DONT} />
          </div>
        </div>

        {/* The one rule that isn't a matter of taste. */}
        <div className="clay clay-white mt-6 rounded-[22px] p-6 sm:p-8">
          <h3 className="text-[22px] font-black tracking-[-0.02em] text-[#a01a40]">
            Harassment, of any kind, ends your membership
          </h3>
          <p className="mt-2 max-w-[75ch] text-[16.5px] leading-[1.7] text-muted">
            You'll be asked to leave and you won't be invited back. If anything
            happens in the room, find an organiser. If you'd rather not do that
            in person,{" "}
            <Link to="/contact" className="font-bold text-accent-deep underline underline-offset-4">
              write to us
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="reveal mt-14">
        <div className="clay clay-butter flex flex-col items-center gap-7 rounded-panel p-7 text-center sm:p-10 md:flex-row md:text-left">
          <CalendarArt day={next?.day} month={next?.month} className="w-[96px] shrink-0" />
          <div className="flex-1">
            <h2 className="text-[28px] font-black tracking-[-0.02em] sm:text-[34px]">That's it. Come along.</h2>
            {next && (
              <p className="mt-2 text-[17px] text-[#3c4668]">
                The next one is {next.weekday}, {next.day} {next.month} at {venue.shortName}.
              </p>
            )}
          </div>
          <Link to={nextEvent ? `/events/${nextEvent.id}` : "/contact"} className="btn btn-lg btn-primary">
            {nextEvent ? "Reserve my seat" : "Ask us something"}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
