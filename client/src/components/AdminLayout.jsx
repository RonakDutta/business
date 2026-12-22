import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { adminApi } from "../api";
import Avatar from "./Avatar.jsx";
import Wordmark from "./Wordmark.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLoad } from "../hooks/useLoad.js";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  ChartIcon,
  CloseIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  ShieldIcon,
  SparkleIcon,
  TicketIcon,
  UsersIcon,
} from "./icons.jsx";

/* The organiser console. Not the public navbar: this is a workspace, so it has
   a rail that stays put while a long list scrolls. */

const NAV = [
  { label: "Overview", to: "/admin", end: true, Icon: ChartIcon },
  { label: "Meetups", to: "/admin/events", Icon: CalendarIcon },
  { label: "Payments", to: "/admin/payments", Icon: TicketIcon, badge: "pendingPayments" },
  { label: "Members", to: "/admin/members", Icon: UsersIcon },
  { label: "Messages", to: "/admin/messages", Icon: MailIcon, badge: "openMessages" },
  { label: "Team", to: "/admin/team", Icon: SparkleIcon },
  { label: "Settings", to: "/admin/settings", Icon: ShieldIcon },
];

function Rail({ overview }) {
  const { user, signOut } = useAuth();

  return (
    <div className="clay clay-white flex h-full flex-col overflow-y-auto rounded-[22px] p-4">
      <Link to="/admin" className="rounded-full px-1.5 pb-1 pt-1.5">
        <Wordmark small />
      </Link>

      <nav className="mt-5 flex flex-1 flex-col gap-1.5">
        {NAV.map(({ label, to, end, Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-[14px] px-4 py-3 font-display text-[16px] font-extrabold transition-colors duration-150 ${
                isActive ? "btn-primary" : "text-muted hover:bg-[#eef3ff] hover:text-ink"
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{label}</span>
            {overview?.[badge] > 0 && (
              <span className="rounded-full bg-[#c22a52] px-2 py-0.5 text-[12.5px] font-black tabular-nums text-white">
                {overview[badge]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <Link to="/" className="btn btn-sm btn-white mt-6">
        Public site
        <ArrowUpRightIcon className="h-4 w-4" />
      </Link>
      <div className="clay-inset mt-4 flex items-center gap-3 rounded-[16px] bg-[#f1f5fd] p-3">
        <Avatar person={user} size={38} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-[14.5px] font-black">{user.name}</div>
          <div className="truncate text-[12.5px] text-muted">{user.email}</div>
        </div>
        <button
          type="button"
          onClick={signOut}
          aria-label="Sign out"
          title="Sign out"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted hover:text-[#b3234b]"
        >
          <LogOutIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // The counts on the rail, shared with the pages through the outlet. Asked for
  // again on every page change, so they keep up with the work.
  const { data: overview, error, reload } = useLoad(adminApi.getOverview);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    reload();
  }, [pathname, reload]);

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[286px] shrink-0 p-4 lg:block">
        <Rail overview={overview} />
      </aside>

      <header className="sticky top-0 z-40 p-3 lg:hidden">
        <div className="clay clay-white flex items-center justify-between rounded-full p-2 pl-3">
          <Link to="/admin" aria-label="Organiser console" className="rounded-full">
            <Wordmark small />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="btn btn-primary h-11 w-11 p-0"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#1b2447]/45 lg:hidden"
          onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="menu-pop absolute inset-y-0 left-0 w-[300px] max-w-[84vw] p-3">
            <Rail overview={overview} />
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="btn btn-white absolute right-3 top-4 h-11 w-11 p-0"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1160px] px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pt-10">
          <Outlet context={{ overview, overviewError: error, reloadOverview: reload }} />
        </div>
      </main>
    </div>
  );
}
