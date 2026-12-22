import { useState } from "react";
import { adminApi } from "../../api";
import { AdminHeader, Loaded, SearchBox } from "../../components/admin.jsx";
import Avatar from "../../components/Avatar.jsx";
import { PeopleArt } from "../../components/ClayArt.jsx";
import { EmptyState, Pill } from "../../components/ui.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { downloadCsv } from "../../lib/csv.js";
import { shortDate } from "../../lib/format.js";

const joined = (member) => shortDate(member.created_at.slice(0, 10));

export default function Members() {
  const state = useLoad(adminApi.getMembers);
  const [query, setQuery] = useState("");
  usePageTitle("Members");

  const text = query.trim().toLowerCase();

  return (
    <>
      <AdminHeader
        title="Members"
        action={
          state.data?.length > 0 && (
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  "members.csv",
                  [
                    ["Name", (member) => member.name],
                    ["Email", (member) => member.email],
                    ["Role", (member) => member.role],
                    ["Joined", (member) => member.created_at.slice(0, 10)],
                    ["Reservations", (member) => member.rsvp_count],
                    ["Latest reservation", (member) => member.last_event],
                  ],
                  state.data,
                )
              }
              className="btn btn-white"
            >
              Download
            </button>
          )
        }
      >
        Everyone with an account.
      </AdminHeader>

      <Loaded state={state}>
        {(members) => {
          const rows = members.filter((member) =>
            `${member.name} ${member.email}`.toLowerCase().includes(text),
          );
          return (
            <>
              <div className="mb-6">
                <SearchBox value={query} onChange={setQuery} label="Search by name or email" />
              </div>

              {rows.length === 0 ? (
                <EmptyState art={PeopleArt} title="Nobody matches that" />
              ) : (
                <div className="clay clay-white overflow-hidden rounded-[22px] px-2 py-3 sm:px-4">
                  <table className="w-full text-left">
                    <thead className="hidden text-[14px] text-muted md:table-header-group">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Member</th>
                        <th className="px-4 py-3 font-semibold">Joined</th>
                        <th className="px-4 py-3 font-semibold">Reservations</th>
                        <th className="px-4 py-3 font-semibold">Latest reservation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((member) => (
                        <tr key={member.id} className="border-t-2 border-line text-[15px] first:border-t-0 md:first:border-t-2">
                          <td className="px-3 py-3 md:px-4">
                            <div className="flex items-center gap-3">
                              <Avatar person={member} size={42} />
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-2 font-display text-[16px] font-extrabold">
                                  {member.name}
                                  {member.role === "admin" && <Pill>Organiser</Pill>}
                                </p>
                                <a href={`mailto:${member.email}`} className="break-all text-[14px] text-muted hover:text-accent">
                                  {member.email}
                                </a>
                                {/* The other columns, folded in here on a phone. */}
                                <p className="text-[14px] text-muted md:hidden">
                                  Joined {joined(member)}, {member.rsvp_count}{" "}
                                  {member.rsvp_count === 1 ? "reservation" : "reservations"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="hidden px-4 py-3 text-muted md:table-cell">{joined(member)}</td>
                          <td className="hidden px-4 py-3 text-muted md:table-cell">{member.rsvp_count}</td>
                          <td className="hidden px-4 py-3 text-muted md:table-cell">
                            {member.last_event ? shortDate(member.last_event) : "None yet"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          );
        }}
      </Loaded>
    </>
  );
}
