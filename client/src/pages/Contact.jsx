import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { contactApi } from "../api";
import { ChatArt, EnvelopeArt } from "../components/ClayArt.jsx";
import MapEmbed from "../components/MapEmbed.jsx";
import MetroRoute from "../components/MetroRoute.jsx";
import { BusyButton, ErrorNote, Field, PageHeader } from "../components/ui.jsx";
import { MailIcon, PhoneIcon, UsersIcon } from "../components/icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

/* Messages land in the organiser console, under Messages. */

const EMAIL = "hello@business4.com";

const TOPICS = [
  "Coming to a meetup",
  "Speaking or hosting a session",
  "Partnering with the community",
  "Something else",
];

function Channel({ Icon, tone, value, href, external, children }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`clay clay-press flex flex-1 items-center gap-4 rounded-card p-5 ${tone}`}
    >
      <span className="clay-sm clay-white grid h-13 w-13 shrink-0 place-items-center rounded-[13px] text-accent">
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0">
        <span className="block break-words font-display text-[18px] font-black">{value}</span>
        <span className="block text-[14.5px] leading-snug text-[#3c4668]">{children}</span>
      </span>
    </a>
  );
}

export default function Contact() {
  const { meetupUrl } = useTheme();
  const { user } = useAuth();
  const { venue } = useSite();
  usePageTitle("Contact");

  const [form, setForm] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  // Signed in? Fill in who they are, unless they've started typing.
  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      name: current.name || user.name,
      email: current.email || user.email,
    }));
  }, [user]);

  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  async function send(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError("We'd like to know who's writing.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return setError("That email doesn't look right, and it's where we reply.");
    if (form.message.trim().length < 10)
      return setError("Tell us a bit more so we can actually answer.");

    setError("");
    setSending(true);
    try {
      await contactApi.sendMessage(
        form.name.trim(),
        form.email.trim(),
        form.topic,
        form.message.trim(),
      );
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  return (
    <div className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title="Talk to the organisers" art={ChatArt}>
        We run this between day jobs, so give us a couple of days. If it's about
        coming along, the{" "}
        <Link to="/guidelines" className="font-bold text-accent-deep underline underline-offset-4">
          guidelines
        </Link>{" "}
        probably answer it faster than we will.
      </PageHeader>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
        <div className="clay clay-white rounded-[22px] p-6 sm:rounded-panel sm:p-9">
          {sent ? (
            <div className="flex flex-col items-center py-8 text-center">
              <EnvelopeArt className="w-[150px]" />
              <h2 className="mt-4 text-[30px] font-black tracking-[-0.02em]">Message sent</h2>
              <p className="mt-2 max-w-[360px] text-[16.5px] leading-relaxed text-muted">
                Thanks, {form.name.split(" ")[0]}. We'll reply to {form.email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForm((current) => ({ ...current, message: "" }));
                  setSent(false);
                }}
                className="btn btn-white mt-7"
              >
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={send} noValidate className="flex flex-col gap-5">
              <h2 className="text-[28px] font-black tracking-[-0.02em]">Send us a message</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name">
                  <input className="clay-field" autoComplete="name" value={form.name} onChange={set("name")} />
                </Field>
                <Field label="Email">
                  <input
                    type="email"
                    autoComplete="email"
                    className="clay-field"
                    value={form.email}
                    onChange={set("email")}
                  />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-2.5 font-display text-[14.5px] font-extrabold">What's it about?</legend>
                <div className="flex flex-wrap gap-2.5">
                  {TOPICS.map((topic) => (
                    <label key={topic} className="cursor-pointer">
                      <input
                        type="radio"
                        name="topic"
                        checked={form.topic === topic}
                        onChange={() => setForm((current) => ({ ...current, topic }))}
                        className="peer sr-only"
                      />
                      <span
                        className={`btn btn-sm peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-accent ${
                          form.topic === topic ? "btn-primary" : "btn-white"
                        }`}
                      >
                        {topic}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label="Message">
                <textarea
                  rows={6}
                  className="clay-field resize-y leading-relaxed"
                  value={form.message}
                  onChange={set("message")}
                />
              </Field>

              <ErrorNote>{error}</ErrorNote>

              <BusyButton type="submit" busy={sending} className="btn-lg btn-primary self-start">
                Send message
              </BusyButton>
            </form>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <Channel Icon={MailIcon} tone="clay-peach" value={EMAIL} href={`mailto:${EMAIL}`}>
            For anything that needs a real answer
          </Channel>
          <Channel Icon={PhoneIcon} tone="clay-mint" value={venue.helpline} href={`tel:${venue.helpline}`}>
            {venue.helplineNote}
          </Channel>
          <Channel Icon={UsersIcon} tone="clay-lilac" value="meetup.com/business4-0" href={meetupUrl} external>
            Our page on Meetup
          </Channel>
        </div>
      </div>

      <section className="mt-6">
        <div className="clay clay-white grid gap-8 rounded-[22px] p-6 sm:rounded-panel sm:p-9 lg:grid-cols-[340px_1fr]">
          <div>
            <h2 className="text-[28px] font-black tracking-[-0.02em]">Where we meet</h2>
            <p className="mt-3 text-[16.5px] leading-[1.65] text-muted">
              <b className="text-ink">{venue.name}</b>
              <br />
              {venue.address}, {venue.city}
            </p>
            <MetroRoute metro={venue.metro} className="mt-7" />
          </div>
          <MapEmbed location={venue} className="min-h-[320px]" />
        </div>
      </section>
    </div>
  );
}
