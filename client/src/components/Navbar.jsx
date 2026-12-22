import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Avatar from "./Avatar.jsx";
import MusicToggle from "./MusicToggle.jsx";
import Wordmark from "./Wordmark.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  ShieldIcon,
} from "./icons.jsx";

// Gallery and Team are reachable from inside the page, so the bar stays down
// to the four things people look for.
const LINKS = [
  { label: "Home", to: "/" },
  { label: "Events", to: "/events" },
  { label: "Guidelines", to: "/guidelines" },
  { label: "Contact", to: "/contact" },
];

/* What an account can open. The desktop menu and the phone menu both use it. */
function accountLinks(isAdmin) {
  const links = [
    { label: "My page", to: "/me", Icon: HomeIcon },
    { label: "Saved events", to: "/events?tab=saved", Icon: HeartIcon },
  ];
  if (isAdmin) links.push({ label: "Organiser console", to: "/admin", Icon: ShieldIcon });
  return links;
}

const menuItem =
  "flex w-full items-center gap-3 rounded-[12px] px-4 py-3 text-left font-display text-[15.5px] font-extrabold transition-colors duration-150 hover:bg-[#eef3ff]";

function AccountMenu({ user, isAdmin, signOut }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  // A page change should never leave a menu hanging open behind the new page.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Your account"
        className="btn btn-white gap-2 py-1.5 pl-1.5 pr-3.5"
      >
        <Avatar person={user} size={34} />
        <span className="hidden max-w-28 truncate text-[15px] lg:block">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 text-subtle transition-[rotate] duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="menu-pop clay clay-white absolute right-0 top-[calc(100%+14px)] w-[270px] origin-top-right rounded-[20px] p-3">
          <div className="px-4 pb-3 pt-2">
            <div className="truncate font-display text-[16px] font-black">{user.name}</div>
            <div className="truncate text-[13px] text-subtle">{user.email}</div>
          </div>

          {accountLinks(isAdmin).map(({ label, to, Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={menuItem}>
              <Icon className="h-5 w-5 text-accent" />
              {label}
            </Link>
          ))}
          <button type="button" onClick={signOut} className={`${menuItem} text-[#b3234b]`}>
            <LogOutIcon className="h-5 w-5" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, isAdmin, signOut } = useAuth();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="clay clay-white relative mx-auto max-w-shell rounded-full py-2.5 pl-3 pr-2.5 sm:pl-4 sm:pr-3">
        <nav className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="Business 4.0, home" className="rounded-full">
            <Wordmark />
          </Link>

          {/* The current page is the raised pill in the track. */}
          <div className="clay-track hidden lg:inline-flex">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-5 py-2.5 font-display text-[15px] font-extrabold transition-colors duration-200 ${
                    isActive ? "clay-sm clay-white text-accent" : "text-muted hover:text-ink"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden shrink-0 items-center whitespace-nowrap gap-2.5 lg:flex">
            <MusicToggle />
            {user ? (
              <AccountMenu user={user} isAdmin={isAdmin} signOut={signOut} />
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3 py-2.5 font-display text-[15px] font-extrabold text-muted hover:text-ink"
                >
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary py-3">
                  Sign up
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <MusicToggle />
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="btn btn-primary h-11 w-11 p-0"
            >
              {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Phone menu */}
        {open && (
          <div className="menu-pop clay clay-white absolute inset-x-0 top-[calc(100%+12px)] max-h-[calc(100dvh-110px)] overflow-y-auto rounded-[22px] p-4 lg:hidden">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `${menuItem} text-[17px] ${isActive ? "bg-[#eef3ff] text-accent" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="mt-3 border-t-2 border-line pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-3 pb-2 pt-1">
                    <Avatar person={user} size={42} />
                    <div className="min-w-0">
                      <div className="truncate font-display text-[16px] font-black">{user.name}</div>
                      <div className="truncate text-[13px] text-subtle">{user.email}</div>
                    </div>
                  </div>
                  {accountLinks(isAdmin).map(({ label, to, Icon }) => (
                    <Link key={to} to={to} onClick={() => setOpen(false)} className={menuItem}>
                      <Icon className="h-5 w-5 text-accent" />
                      {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setOpen(false);
                    }}
                    className={`${menuItem} text-[#b3234b]`}
                  >
                    <LogOutIcon className="h-5 w-5" />
                    Sign out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 p-1">
                  <Link to="/login" className="btn btn-white">
                    Log in
                  </Link>
                  <Link to="/signup" className="btn btn-primary">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
