"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { errorMessage } from "./apiClient";

interface Loaded<T> {
  key: string;
  data: T | null;
  error: string | null;
}


// load data for a key and reload on demand
function useLoad<T>(key: string, load: () => Promise<T>) {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const [version, setVersion] = useState(0);
  const loadLatest = useEffectEvent(load);

  useEffect(() => {
    // ignore stale response
    let cancelled = false;

    async function run() {
      try {
        const data = await loadLatest();

        if (!cancelled) {
          setLoaded({ key, data, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setLoaded({ key, data: null, error: errorMessage(err) });
        }
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [key, version]);

  function reload() {
    setVersion(version + 1);
  }

  // ignore data loaded for a previous key
  if (loaded === null || loaded.key !== key) {
    return { data: null, error: null, reload };
  }

  return { data: loaded.data, error: loaded.error, reload };
}

export default useLoad;
