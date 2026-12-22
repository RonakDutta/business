import { Link } from "react-router-dom";
import { CompassArt } from "../components/ClayArt.jsx";
import { Heading } from "../components/ui.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function NotFound() {
  usePageTitle("Page not found");

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-shell flex-col items-center justify-center px-6 py-16 text-center">
      <CompassArt className="w-[130px]" />
      <Heading as="h1" className="mt-6">
        This page isn't on the calendar
      </Heading>
      <p className="mt-4 max-w-[440px] text-[17px] leading-[1.7] text-muted">
        The link may be old, or the meetup was moved to another date.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/events" className="btn btn-lg btn-primary">See the events</Link>
        <Link to="/" className="btn btn-lg btn-white">Go home</Link>
      </div>
    </section>
  );
}
