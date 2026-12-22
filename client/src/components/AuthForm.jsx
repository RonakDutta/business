import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import NameBadge from "./NameBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { BusyButton, ErrorNote, Field } from "./ui.jsx";
import { CalendarIcon, CheckIcon } from "./icons.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

/* ===========================================================================
   Log in and sign up.

   Every meetup starts the same way: everyone says who they are. So the page is
   built around a name badge that fills in as you type. On phones the badge is a
   slim strip above the form.
   =========================================================================== */

/* Local to this file, the only place in the app that needs an eye. */
function EyeIcon({ off = false, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3.2" />
      {off && <path d="M4 20L20 4" />}
    </svg>
  );
}

/* Where to go after signing in. Only ever a page on this site: a link like
   ?next=//somewhere-else.com must not send people away. */
function safeNext(next) {
  return next && /^\/(?![/\\])/.test(next) ? next : "/me";
}

/* "priya.sharma@x.com" -> "Priya". Only used for the greeting on sign in. */
function nameFromEmail(email) {
  const local = email.split("@")[0] || "";
  const first = local.split(/[._\-+0-9]/).find(Boolean) || "";
  return first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "";
}

/* ---------------------------------------------------------------------------
   The page
   --------------------------------------------------------------------------- */
export default function AuthForm({ mode = "login", onSubmit }) {
  const isSignup = mode === "signup";
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { nextEvent } = useEvents();
  const { user } = useAuth();
  usePageTitle(isSignup ? "Sign up" : "Log in");

  const next = safeNext(params.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* Coming from an RSVP? Say so, otherwise the redirect back looks random. */
  const returning = next.startsWith("/events/");
  const keepNext = next !== "/me" ? `?next=${encodeURIComponent(next)}` : "";

  const badgeName = isSignup ? name.trim() : nameFromEmail(email);
  const badge = {
    name: badgeName,
    placeholder: isSignup ? "Your name" : "Good to see you",
    greeting: isSignup ? "my name is" : "welcome back",
    event: nextEvent,
  };

  const passwordOk = password.length >= 6;

  const submit = async () => {
    if (submitting) return;
    if (isSignup && !name.trim()) return setError("Tell us your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError("That email doesn't look right.");
    if (!passwordOk)
      return setError("Password needs to be at least 6 characters.");

    setError("");
    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), email: email.trim(), password });
      navigate(next, { replace: true });
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Already signed in? There is nothing to do here.
  if (user) return <Navigate to={next} replace />;

  const tab = (active) =>
    `rounded-full py-3 text-center font-display text-[15.5px] font-extrabold transition-colors duration-200 ${
      active ? "clay-sm clay-white text-accent" : "text-muted hover:text-ink"
    }`;

  return (
    <section className="mx-auto max-w-shell px-4 pb-10 pt-8 sm:px-6 md:px-10 md:pt-14">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_480px] lg:gap-16">
        <div className="relative mx-auto hidden w-full max-w-[520px] py-8 lg:block">
          <NameBadge {...badge} />
        </div>

        <div>
          <div className="mb-5 lg:hidden">
            <NameBadge {...badge} compact />
          </div>

          <div className="clay clay-white rounded-[24px] p-6 sm:rounded-panel sm:p-9">
            <div className="clay-track grid w-full grid-cols-2">
              <Link to={`/login${keepNext}`} className={tab(!isSignup)}>
                Log in
              </Link>
              <Link to={`/signup${keepNext}`} className={tab(isSignup)}>
                Sign up
              </Link>
            </div>

            <h1 className="mt-7 text-[34px] font-black leading-tight tracking-[-0.03em] sm:text-[40px]">
              {isSignup ? "Join the room" : "Welcome back"}
            </h1>
            <p className="mt-2 text-[16px] leading-relaxed text-muted">
              {isSignup
                ? "It takes a minute, and you need it to reserve a seat."
                : "Log in to reserve seats and see the ones you have."}
            </p>

            {returning && (
              <p className="mt-5 flex items-start gap-3 rounded-[14px] bg-[#dbe6ff] px-4 py-3 text-[14.5px] font-semibold leading-relaxed text-accent-deep">
                <CalendarIcon className="mt-0.5 h-5 w-5 shrink-0" />
                Then we'll take you straight back to the meetup.
              </p>
            )}

            <form
              className="mt-6 flex flex-col gap-5"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              {isSignup && (
                <Field label="Your name">
                  <input
                    className="clay-field"
                    autoComplete="name"
                    placeholder="What goes on your badge?"
                    value={name}
                    maxLength={40}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Field>
              )}

              <Field label="Email">
                <input
                  className="clay-field"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              <Field label="Password">
                <span className="relative block">
                  <input
                    className="clay-field pr-14"
                    type={show ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    placeholder={isSignup ? "At least 6 characters" : ""}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-subtle hover:text-ink"
                  >
                    <EyeIcon off={show} className="h-5 w-5" />
                  </button>
                </span>
              </Field>

              {isSignup && (
                <p
                  className={`-mt-2 flex items-center gap-2 text-[14px] font-semibold ${
                    passwordOk ? "text-[#0c6b42]" : "text-subtle"
                  }`}
                >
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full ${
                      passwordOk ? "bg-[#158355] text-white" : "bg-[#d5def6] text-transparent"
                    }`}
                  >
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  6 characters or more
                </p>
              )}

              <ErrorNote>{error}</ErrorNote>

              <BusyButton type="submit" busy={submitting} className="btn-lg btn-primary mt-1">
                {isSignup ? "Create my account" : "Log in"}
              </BusyButton>
            </form>

            <p className="mt-6 text-center text-[14.5px] text-muted">
              {isSignup ? (
                <>
                  By joining you agree to the{" "}
                  <Link to="/guidelines#house-rules" className="font-bold text-accent-deep underline underline-offset-4">
                    house rules
                  </Link>
                  .
                </>
              ) : (
                <>
                  Forgotten your password?{" "}
                  <Link to="/contact" className="font-bold text-accent-deep underline underline-offset-4">
                    Ask us to reset it
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
