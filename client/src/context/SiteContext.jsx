import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { settingsApi, teamApi, venueApi } from "../api";
import { VENUE } from "../data/venue.js";
import { team as defaultTeam } from "../data/team.js";
import { HOST } from "../data/events.js";

const SiteContext = createContext(null);

const DEFAULT_SETTINGS = {
  autoSchedule: true,
  editionsAhead: 3,
  defaultFee: 150,
  upiId: null,
  upiName: null,
  filmUrl: null,
};

// The venue, the team and the site settings. All three are edited in the
// organiser console. The files in src/data are what shows until they load, or
// if the server can't be reached.
export function SiteProvider({ children }) {
  const [venueFromServer, setVenue] = useState(null);
  const [teamFromServer, setTeam] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const reloadVenue = useCallback(async () => {
    setVenue(await venueApi.getVenue());
  }, []);

  const reloadTeam = useCallback(async () => {
    setTeam(await teamApi.getTeam());
  }, []);

  const reloadSettings = useCallback(async () => {
    setSettings(await settingsApi.getSettings());
  }, []);

  useEffect(() => {
    // Each one on its own, so one failing doesn't take the others with it.
    reloadVenue().catch(() => {});
    reloadTeam().catch(() => {});
    reloadSettings().catch(() => {});
  }, [reloadVenue, reloadTeam, reloadSettings]);

  const value = useMemo(() => {
    const venue = { ...VENUE };
    for (const [key, fieldValue] of Object.entries(venueFromServer || {})) {
      if (fieldValue) venue[key] = fieldValue;
    }
    venue.name = venue.name.replace(/\s+,/g, ",");

    const team = teamFromServer.length > 0 ? teamFromServer : defaultTeam;
    const hostFirstName = HOST.name.split(" ")[0].toLowerCase();
    const hostOnTeam = team.find((person) =>
      person.name.toLowerCase().startsWith(hostFirstName),
    );

    return {
      venue,
      team,
      teamFromServer,
      host: { ...HOST, avatar: hostOnTeam?.image },
      settings,
      reloadVenue,
      reloadTeam,
      reloadSettings,
    };
  }, [venueFromServer, teamFromServer, settings, reloadVenue, reloadTeam, reloadSettings]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
