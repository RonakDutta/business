import FilmSection from "../components/FilmSection.jsx";
import Hero from "../components/Hero.jsx";
import UpcomingSection from "../components/UpcomingSection.jsx";
import AboutSection from "../components/AboutSection.jsx";
import PositioningSection from "../components/PositioningSection.jsx";
import Testimonials from "../components/Testimonials.jsx";
import GlimpsesSection from "../components/GlimpsesSection.jsx";
import Team from "../components/Team.jsx";
import { Heading } from "../components/ui.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function Home() {
  const { settings, team } = useSite();
  usePageTitle();

  return (
    <>
      <FilmSection url={settings.filmUrl} />
      <Hero />
      <UpcomingSection />
      <AboutSection />
      <PositioningSection />
      <Testimonials />
      <GlimpsesSection />

      <section id="team" className="px-5 py-14 sm:px-6 md:px-10 md:py-20">
        <div className="mx-auto max-w-shell">
          <div className="reveal mb-9 max-w-[620px] md:mb-12">
            <Heading>The people who run it</Heading>
            <p className="mt-4 text-[17px] leading-[1.7] text-muted sm:text-[18px]">
              They show up early, stack the chairs, and make sure you leave
              knowing someone new.
            </p>
          </div>
          <Team members={team} />
        </div>
      </section>
    </>
  );
}
