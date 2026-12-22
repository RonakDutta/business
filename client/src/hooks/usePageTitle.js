import { useEffect } from "react";

const SITE = "Business 4.0";

/** Sets the browser tab title. Leave the title out for the home page. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} - A community that grows together`;
  }, [title]);
}
