import { useState } from "react";
import { LinkedInIcon } from "./icons.jsx";
import { initials, toneAt } from "../lib/tones.js";

function Portrait({ person, tone }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (person.image && failedSrc !== person.image) {
    return (
      <img
        src={person.image}
        alt={person.name}
        loading="lazy"
        onError={() => setFailedSrc(person.image)}
        className="h-full w-full object-cover"
      />
    );
  }

  // No photo yet: a head and shoulders, with their initials.
  return (
    <div aria-hidden="true" className={`flex h-full flex-col items-center justify-end overflow-hidden ${tone}`}>
      <span className="clay clay-white z-10 grid h-[92px] w-[92px] place-items-center rounded-full font-display text-[32px] font-black sm:h-[112px] sm:w-[112px] sm:text-[38px]">
        {initials(person.name)}
      </span>
      <span className="clay clay-white -mt-3 h-[34%] w-[74%] rounded-t-[90px]" />
    </div>
  );
}

export default function Team({ members }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {members.map((person, index) => (
        <div key={person.id} data-stagger className="reveal">
          <div className="clay clay-white h-full rounded-card p-2.5 sm:p-3">
            <div className="aspect-[4/5] overflow-hidden rounded-[14px]">
              <Portrait person={person} tone={toneAt(index)} />
            </div>
            <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-4 sm:px-3">
              <div className="min-w-0">
                <h3 className="text-[17px] font-black leading-tight tracking-[-0.015em] sm:text-[20px]">
                  {person.name}
                </h3>
                <p className="mt-0.5 text-[14px] text-muted">{person.role}</p>
              </div>
              {person.linkedin && (
                <a
                  href={person.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${person.name} on LinkedIn`}
                  className="btn btn-white h-11 w-11 shrink-0 p-0 text-accent"
                >
                  <LinkedInIcon className="h-[18px] w-[18px]" />
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
