import Avatar from "./Avatar.jsx";

/**
 * Overlapping faces with a "+n" at the end. `total` is everyone going, so the
 * last chip counts the people who aren't shown.
 */
export default function AvatarStack({ people = [], total = 0, max = 4, size = 30 }) {
  const shown = people.slice(0, max);
  if (!shown.length) return null;

  const more = Math.max(0, total - shown.length);

  return (
    <div className="flex -space-x-2">
      {shown.map((person) => (
        <Avatar key={person.id} person={person} size={size} className="ring-2 ring-white" />
      ))}
      {more > 0 && (
        <span
          style={{ width: size, height: size }}
          className="z-10 grid shrink-0 place-items-center rounded-full bg-accent font-display text-[11px] font-black text-white ring-2 ring-white"
        >
          +{more > 99 ? "99" : more}
        </span>
      )}
    </div>
  );
}
