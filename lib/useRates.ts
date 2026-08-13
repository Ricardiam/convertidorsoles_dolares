"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RatesPayload } from "./types";

const POLL_MS = 60_000;

export function useRates() {
  const [data, setData] = useState<RatesPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/rates", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as RatesPayload;
      if (!mounted.current) return;
      setData(json);
      setError(null);
    } catch (err) {
      if (!mounted.current) return;
      // Se conserva la última cotización buena: es mejor un dato de hace
      // un minuto con su timestamp que vaciar la pantalla.
      setError((err as Error).message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();

    const id = setInterval(load, POLL_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      mounted.current = false;
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  return { data, error, loading, refresh: load };
}
