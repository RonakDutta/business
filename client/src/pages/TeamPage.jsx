import { Link } from "react-router-dom";
import { PeopleArt } from "../components/ClayArt.jsx";
import Team from "../components/Team.jsx";
import { PageHeader } from "../components/ui.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function TeamPage() {
  const { team } = useSite();
  usePageTitle("Team");

  return (
    <div className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title="The organisers" art={PeopleArt}>
        We run Business 4.0 between day jobs. We open the doors, keep the
        sessions on time, and make sure nobody stands in a corner alone.
      </PageHeader>

      <div className="mt-10">
        <Team members={team} />
      </div>

      <div className="reveal mt-12">
        <div className="clay clay-butter flex flex-col items-start gap-6 rounded-panel p-7 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[26px] font-black tracking-[-0.02em] sm:text-[32px]">
              Want a word with us?
            </h2>
            <p className="mt-2 max-w-[520px] text-[16.5px] leading-[1.65] text-[#3c4668]">
              Ask about the next meetup, a partnership, or running a session.
            </p>
          </div>
          <Link to="/contact" className="btn btn-lg btn-primary">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
