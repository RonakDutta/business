import Stats from "./Stats.jsx";
import { Heading } from "./ui.jsx";
import { audience, stats } from "../data/events.js";
import { toneAt } from "../lib/tones.js";

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-24 px-5 py-14 sm:px-6 md:px-10 md:py-20">
      <div className="mx-auto max-w-shell">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="reveal">
            <Heading>Not a seminar. A room where people actually talk.</Heading>

            <div className="mt-6 flex max-w-[620px] flex-col gap-4 text-[17px] leading-[1.75] text-muted sm:text-[18px]">
              <p>
                Business 4.0 started as a handful of people meeting on a
                Saturday morning because the usual networking events were all
                pitch and no substance. Nearly two hundred editions later it is
                still the same idea: no stage, no sales deck, no badges.
              </p>
              <p>
                Everyone says who they are and what they are stuck on, and the
                room answers. You leave with the name of someone who has already
                solved the thing you are wrestling with.
              </p>
            </div>
          </div>

          <div className="reveal" data-delay="0.1">
            <div className="clay clay-white rounded-panel p-6 sm:p-8">
              <h3 className="text-[22px] font-black tracking-[-0.02em]">Who turns up</h3>
              <ul className="mt-5 grid grid-cols-2 gap-3.5">
                {audience.map((person, index) => (
                  <li
                    key={person}
                    className={`clay-sm grid min-h-[76px] place-items-center rounded-[16px] px-3 py-3 text-center font-display text-[15.5px] font-extrabold leading-tight sm:text-[17px] ${toneAt(index)}`}
                  >
                    {person}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <Stats items={stats} />
      </div>
    </section>
  );
}
