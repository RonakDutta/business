import { Link, useParams } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import BackLink from "../components/BackLink.jsx";
import NotFound from "./NotFound.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { getTestimonial, testimonials } from "../data/testimonials.js";
import { toneAt } from "../lib/tones.js";

export default function TestimonialDetail() {
  const { id } = useParams();
  const person = getTestimonial(id);
  usePageTitle(person?.name);

  if (!person) return <NotFound />;

  // Same colour here as on the home page.
  const index = testimonials.indexOf(person);
  const others = [1, 2, 3].map((step) => (index + step) % testimonials.length);

  return (
    <article className="mx-auto max-w-[960px] px-4 pb-10 pt-6 sm:px-6 md:pt-10">
      <BackLink to={-1}>Back</BackLink>

      <div className={`clay mt-6 rounded-panel p-7 sm:p-12 ${toneAt(index)}`}>
        <h1 className="font-display text-[27px] font-black leading-[1.25] tracking-[-0.02em] sm:text-[40px]">
          “{person.quote}”
        </h1>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Avatar person={{ ...person, avatar: person.photo }} size={60} />
          <div className="mr-auto">
            <p className="font-display text-[19px] font-black">{person.name}</p>
            <p className="text-[15px] text-[#3c4668]">{person.role}</p>
          </div>
          <span className="btn-white rounded-full px-5 py-2.5 font-display text-[15.5px] font-extrabold text-accent-deep">
            {person.outcome}
          </span>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-[66ch] flex-col gap-5 text-[17.5px] leading-[1.8] text-muted sm:text-[18.5px]">
        {person.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <h2 className="mt-16 text-[26px] font-black tracking-[-0.02em]">More from the room</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {others.map((otherIndex) => {
          const other = testimonials[otherIndex];
          return (
            <Link
              key={other.id}
              to={`/testimonials/${other.id}`}
              className={`clay clay-press flex flex-col rounded-card p-6 ${toneAt(otherIndex)}`}
            >
              <p className="flex-1 font-display text-[17px] font-bold leading-[1.5]">“{other.quote}”</p>
              <p className="mt-4 text-[14.5px] font-semibold text-[#3c4668]">{other.name}</p>
            </Link>
          );
        })}
      </div>
    </article>
  );
}
