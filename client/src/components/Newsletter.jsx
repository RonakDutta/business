import { useState } from "react";
import { subscribersApi } from "../api";
import { EnvelopeArt } from "./ClayArt.jsx";
import { BusyButton } from "./ui.jsx";
import { CheckIcon } from "./icons.jsx";

/** The sign-up strip at the top of the footer. Sits on the blue slab. */
export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | busy | done
  const [error, setError] = useState("");

  async function subscribe(event) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("That email doesn't look right. Check it and try again.");
      return;
    }

    setStatus("busy");
    setError("");
    try {
      await subscribersApi.subscribe(email.trim());
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-5">
        <EnvelopeArt className="w-[64px] shrink-0 sm:w-[76px]" />
        <div>
          <h2 className="text-[25px] font-black leading-tight tracking-[-0.02em] sm:text-[30px]">
            Hear about the next one
          </h2>
          <p className="mt-1.5 max-w-[360px] text-[15.5px] leading-relaxed text-white/90">
            New dates and notes from the room. Nothing else.
          </p>
        </div>
      </div>

      {status === "done" ? (
        <p className="clay-sm clay-mint flex items-center gap-3 rounded-full px-6 py-4 font-display text-[16px] font-extrabold text-ink">
          <CheckIcon className="h-5 w-5" />
          You're on the list.
        </p>
      ) : (
        <form onSubmit={subscribe} noValidate className="w-full lg:max-w-[460px]">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              autoComplete="email"
              aria-label="Your email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className="clay-field min-w-0 flex-1 rounded-full px-6 [--clay-shade:#1b3fae]"
            />
            <BusyButton type="submit" busy={status === "busy"} className="btn-white">
              Subscribe
            </BusyButton>
          </div>
          {error && (
            <p role="alert" className="mt-3 px-2 text-[14.5px] font-bold">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
