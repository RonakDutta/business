import { Link } from "react-router-dom";
import Avatar from "./Avatar.jsx";
import { Heading } from "./ui.jsx";
import { ArrowRightIcon } from "./icons.jsx";
import { testimonials } from "../data/testimonials.js";
import { toneAt } from "../lib/tones.js";

function TestimonialCard({ person, tone, duplicate }) {
  return (
    <Link
      to={`/testimonials/${person.id}`}
      tabIndex={duplicate ? -1 : undefined}
      className={`clay clay-press flex h-full w-[290px] flex-col rounded-[22px] p-6 sm:w-[350px] sm:p-7 ${tone}`}
    >
      <span className="btn-white w-fit rounded-full px-4 py-2 font-display text-[14px] font-extrabold text-accent-deep">
        {person.outcome}
      </span>

      <p className="mt-5 flex-1 font-display text-[18px] font-bold leading-[1.5] sm:text-[19px]">
        “{person.quote}”
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Avatar person={{ ...person, avatar: person.photo }} size={46} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-[16px] font-black">{person.name}</div>
          <div className="truncate text-[13.5px] text-[#3c4668]">{person.role}</div>
        </div>
        <ArrowRightIcon className="h-5 w-5 shrink-0" />
      </div>
    </Link>
  );
}

// The row loops forever rather than ending in dead space; the cards are links,
// so it stops the moment you point at it.
export default function Testimonials() {
  return (
    <section className="py-14 md:py-20">
      <div className="px-5 sm:px-6 md:px-10">
        <div className="reveal mx-auto max-w-shell">
          <Heading>What people walked out with</Heading>
          <p className="mt-4 text-[17px] text-muted sm:text-[18px]">Tap any of them for the whole story.</p>
        </div>
      </div>

      <div className="marquee marquee-mask reveal mt-4 overflow-hidden md:mt-6">
        {/* The list twice: the second copy is what makes the loop seamless, and
            it is hidden from screen readers and the tab order. */}
        <ul className="marquee-track">
          {[...testimonials, ...testimonials].map((person, index) => {
            const duplicate = index >= testimonials.length;
            return (
              <li
                key={`${person.id}-${index}`}
                aria-hidden={duplicate || undefined}
                /* A margin rather than a gap: every item has to take the same
                   width for the -50% loop to land exactly. */
                className="mr-6 flex pb-12 pt-6"
              >
                <TestimonialCard
                  person={person}
                  tone={toneAt(index % testimonials.length)}
                  duplicate={duplicate}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
