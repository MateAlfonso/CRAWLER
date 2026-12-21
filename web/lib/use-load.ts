"use client";

import { useCallback, useEffect, useState } from "react";

// Carga datos al montar la página. Con `pollMs` los refresca cada tanto, para ver
// avanzar una corrida sin recargar. `load` tiene que ser estable (useCallback).
export function useLoad<T>(load: () => Promise<T>, pollMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError(null);
    } catch (error) {
      setError((error as Error).message);
    }
  }, [load]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- los setState corren después del await
    reload();
    if (!pollMs) return;
    const timer = setInterval(reload, pollMs);
    return () => clearInterval(timer);
  }, [reload, pollMs]);

  return { data, setData, error, reload };
}
