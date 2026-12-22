import Avatar from "./Avatar.jsx";

function Person({ person, note }) {
  return (
    <li className="flex items-center gap-3">
      <Avatar person={person} size={46} />
      <div className="min-w-0">
        <div className="truncate font-display text-[16px] font-extrabold">{person.name}</div>
        {note && <div className="text-[13.5px] text-muted">{note}</div>}
      </div>
    </li>
  );
}

/** Who is in the room. The host runs every one, so they lead the list. */
export default function AttendeeList({ attendees = [], total = 0, past = false, host }) {
  const more = Math.max(0, total - attendees.length);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
        <Person person={host} note={host.role} />
        {attendees.map((person) => (
          <Person key={person.id} person={person} />
        ))}
      </ul>

      {more > 0 && (
        <p className="mt-6 text-[15.5px] text-muted">
          and {more.toLocaleString("en-IN")} more {past ? "who came" : "on the way"}
        </p>
      )}
      {!past && total === 0 && (
        <p className="mt-6 text-[15.5px] text-muted">Nobody has reserved yet. Be the first.</p>
      )}
    </>
  );
}
