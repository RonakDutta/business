import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads something from the server when the page opens.
 * `const { data, error, loading, reload } = useLoad(getMembers);`
 */
export function useLoad(load) {
  const fn = useRef(load);
  fn.current = load;
  const [state, setState] = useState({ data: null, error: "", loading: true });

  const reload = useCallback(async () => {
    try {
      const data = await fn.current();
      setState({ data, error: "", loading: false });
    } catch (err) {
      setState((current) => ({ ...current, error: err.message, loading: false }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
