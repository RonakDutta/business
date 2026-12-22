import { Link } from "react-router-dom";
import Newsletter from "./Newsletter.jsx";
import Wordmark from "./Wordmark.jsx";
import { SOCIALS } from "../data/socials.js";
import { useSite } from "../context/SiteContext.jsx";
import { FacebookIcon, InstagramIcon, LinkedInIcon, UsersIcon, XIcon } from "./icons.jsx";

/* Add a network: add it to data/socials.js, then map its icon here. */
const ICONS = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  x: XIcon,
  linkedin: LinkedInIcon,
  meetup: UsersIcon,
};

const linkLook = "text-[15px] text-white/90 underline-offset-4 hover:text-white hover:underline";

function Column({ heading, className = "", children }) {
  return (
    <div className={`flex flex-col items-start gap-3 ${className}`}>
      <h3 className="font-display text-[16px] font-black">{heading}</h3>
      {children}
    </div>
  );
}

/** One big slab of blue clay at the bottom of every page. */
export default function Footer() {
  const { venue } = useSite();

  return (
    <footer className="px-3 pb-3 pt-10 sm:px-5 sm:pb-5 md:pt-16">
      <div className="clay-blue mx-auto max-w-[1360px] rounded-[28px] px-6 py-10 sm:rounded-[32px] sm:px-12 sm:py-14 lg:px-16">
        <Newsletter />

        <div className="mt-12 grid grid-cols-2 gap-10 border-t-2 border-white/20 pt-10 lg:grid-cols-[1.7fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 sm:col-span-1">
            <Wordmark light />
            <p className="mt-4 max-w-[290px] text-[15px] leading-relaxed text-white/90">
              Founders, marketers and freelancers who meet every second Saturday
              at {venue.shortName}.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {SOCIALS.filter((social) => social.url && ICONS[social.id]).map((social) => {
                const Icon = ICONS[social.id];
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label}, ${social.handle}`}
                    className="btn btn-white h-11 w-11 p-0 text-accent"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                );
              })}
            </div>
          </div>

          <Column heading="Explore">
            <Link to="/events" className={linkLook}>Events</Link>
            <Link to="/gallery" className={linkLook}>Gallery</Link>
            <Link to="/team" className={linkLook}>Team</Link>
          </Column>

          <Column heading="Community">
            <Link to="/guidelines" className={linkLook}>Guidelines</Link>
            <Link to="/guidelines#house-rules" className={linkLook}>House rules</Link>
            <Link to="/contact" className={linkLook}>Contact</Link>
          </Column>

          <Column heading="Reach us" className="col-span-2 sm:col-span-1">
            <a href="mailto:hello@business4.com" className={linkLook}>hello@business4.com</a>
            <a href={`tel:${venue.helpline}`} className={linkLook}>{venue.helpline}</a>
            <Link to="/contact" className={`${linkLook} max-w-[220px]`}>{venue.name}, {venue.city}</Link>
          </Column>
        </div>

        <p className="mt-10 text-[14px] text-white/85">
          © {new Date().getFullYear()} Business 4.0 Community
        </p>
      </div>
    </footer>
  );
}
