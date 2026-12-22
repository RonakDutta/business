import { useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import AvatarStack from "./AvatarStack.jsx";
import { BulbArt, CalendarArt, TicketArt } from "./ClayArt.jsx";
import HeroRoad from "./HeroRoad.jsx";
import TextType from "./TextType.jsx";
import { ArrowRightIcon } from "./icons.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { dateParts, daysAway } from "../lib/format.js";

const TYPED = ["Business 4.0", "Community", "Growth", "Networking"];

/** Who is coming to the next meetup. Real people, so it hides until someone is. */
function GoingCard({ event }) {
  if (!event?.attendeeCount) return null;

  return (
    <Link
      to={`/events/${event.id}`}
      className="clay clay-white clay-press absolute -bottom-9 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full py-2.5 pl-3 pr-5 sm:-bottom-8"
    >
      <AvatarStack
        people={event.attendees}
        total={event.attendeeCount}
        max={3}
        size={36}
      />
      <span className="text-[14.5px] font-bold text-ink">
        {event.attendeeCount} coming on {dateParts(event.id).day} {dateParts(event.id).month}
      </span>
    </Link>
  );
}

function Illustration({ date, event }) {
  const { day, month } = date ? dateParts(date) : {};

  return (
    <div className="relative isolate mx-auto w-full max-w-[540px]">
      {/* The dotted plate the picture is pinned to */}
      <div
        aria-hidden="true"
        className="hero-plate clay absolute inset-0 -z-10 translate-x-3 translate-y-3 rotate-[3deg] rounded-[26px] sm:translate-x-5 sm:translate-y-4 sm:rounded-[32px]"
      />
      <div className="clay clay-white -rotate-[1.5deg] rounded-[26px] p-3 sm:rounded-[32px] sm:p-4">
        <img
          src="/images/illustration/what-is-business-4.webp"
          alt="A person at a laptop explaining an idea"
          width="1000"
          height="1000"
          fetchPriority="high"
          className="block h-auto w-full rounded-[22px] sm:rounded-[24px]"
        />
      </div>

      <CalendarArt
        day={day}
        month={month}
        className="float absolute -right-3 -top-11 w-[104px] rotate-[6deg] sm:-right-8 sm:-top-14 sm:w-[140px]"
      />
      <BulbArt className="float absolute -left-4 -top-10 w-[76px] -rotate-[10deg] [animation-delay:-2s] sm:-left-10 sm:-top-12 sm:w-[104px]" />
      <TicketArt className="float absolute -bottom-10 -right-9 hidden w-[116px] [animation-delay:-4s] sm:block" />

      <GoingCard event={event} />
    </div>
  );
}

export default function Hero() {
  const still = useReducedMotion();
  const { nextEvent, expectedDate } = useEvents();
  const date = nextEvent?.id || expectedDate;

  return (
    <section
      id="top"
      className="relative isolate -mt-24 px-5 pb-20 pt-36 sm:px-6 md:px-10 md:pb-28 md:pt-44"
    >
      <div aria-hidden="true" className="hero-glow absolute inset-0 -z-20" />
      <HeroRoad />

      <div className="mx-auto grid max-w-shell items-center gap-20 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="text-[40px] font-black leading-[1.12] tracking-[-0.03em] sm:text-[60px] lg:text-[64px] xl:text-[74px]">
            <span className="sr-only">What is Business 4.0?</span>
            <span aria-hidden="true">
              What is
              <br />
              {/* The typed word shares a grid cell with an invisible copy of
                  the longest one, so the line never changes width. */}
              <span className="inline-grid whitespace-nowrap">
                <span className="invisible col-start-1 row-start-1">Business 4.0|?</span>
                <span className="col-start-1 row-start-1 justify-self-center text-accent lg:justify-self-start">
                  {still ? (
                    "Business 4.0"
                  ) : (
                    <TextType
                      text={TYPED}
                      typingSpeed={75}
                      deletingSpeed={40}
                      pauseDuration={2200}
                      cursorClassName="font-normal"
                    />
                  )}
                  <span className="text-ink">?</span>
                </span>
                {/* A pen stroke under the typed word */}
                <svg
                  viewBox="0 0 300 16"
                  preserveAspectRatio="none"
                  className="col-start-1 row-start-2 h-3 w-[88%] justify-self-center text-[#ffc94d] sm:h-4 lg:justify-self-start"
                >
                  <path
                    d="M4 11C58 3 112 3 160 8s92 5 136-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-[520px] text-[17px] leading-[1.7] text-muted sm:text-[19px]">
            A room full of marketers, founders and freelancers who meet every
            second Saturday to network genuinely and share what actually worked.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <Link
              to={nextEvent ? `/events/${nextEvent.id}` : "/events"}
              className="btn btn-lg btn-primary"
            >
              {nextEvent ? "Come to the next one" : "See the events"}
              <ArrowRightIcon className="h-5 w-5" />
            </Link>
            <a href="#about" className="btn btn-lg btn-white">
              Know more
            </a>
          </div>

          {date && (
            <p className="mt-6 text-[15.5px] font-semibold text-muted">
              The next meetup is {daysAway(date)}.
            </p>
          )}
        </div>

        <Illustration date={date} event={nextEvent} />
      </div>
    </section>
  );
}
