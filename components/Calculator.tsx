"use client";

import { useMemo, useState } from "react";
import { bestToBuy, bestToSell } from "@/lib/best";
import { formatPen } from "@/lib/format";
import type { Quote } from "@/lib/types";
import { Skeleton } from "./Price";

type Mode = "compro" | "vendo";

export function Calculator({
  quotes,
  loading,
}: {
  quotes: Quote[];
  loading: boolean;
}) {
  const [mode, setMode] = useState<Mode>("compro");
  const [usd, setUsd] = useState("1000");
  const [pen, setPen] = useState("");
  const [edited, setEdited] = useState<"usd" | "pen">("usd");

  const best = useMemo(
    () => (mode === "compro" ? bestToBuy(quotes) : bestToSell(quotes)),
    [mode, quotes],
  );
  const rate = mode === "compro" ? (best?.sell ?? null) : (best?.buy ?? null);

  // Sólo se recalcula el campo que el usuario NO está escribiendo, para que
  // el cursor no salte mientras teclea.
  const derived = useMemo(() => {
    if (rate === null) return { usd: "", pen: "" };
    if (edited === "usd") {
      const n = parseFloat(usd);
      return {
        usd,
        pen: Number.isFinite(n) ? (n * rate).toFixed(2) : "",
      };
    }
    const n = parseFloat(pen);
    return {
      usd: Number.isFinite(n) ? (n / rate).toFixed(2) : "",
      pen,
    };
  }, [rate, edited, usd, pen]);

  const fieldClass =
    "w-full rounded-xl border border-line bg-bg px-3 py-3 pl-10 text-2xl font-bold tnum text-fg outline-none transition-colors focus:border-buy/60";

  return (
    <section
      id="calculadora"
      aria-labelledby="calc-title"
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="calc-title" className="text-base font-bold">
          Calculadora
        </h2>
        <div
          className="flex rounded-lg border border-line p-0.5"
          role="tablist"
          aria-label="Dirección del cambio"
        >
          {(["compro", "vendo"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                mode === m ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {m === "compro" ? "Compro dólares" : "Vendo dólares"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-[54px] w-full" />
          <Skeleton className="h-[54px] w-full" />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="calc-usd" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-faint">
              Dólares (USD)
            </label>
            <div className="relative">
              <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-faint">
                $
              </span>
              <input
                id="calc-usd"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={derived.usd}
                onChange={(e) => {
                  setEdited("usd");
                  setUsd(e.target.value);
                }}
                className={fieldClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="calc-pen" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-faint">
              Soles (PEN)
            </label>
            <div className="relative">
              <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-faint">
                S/
              </span>
              <input
                id="calc-pen"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={derived.pen}
                onChange={(e) => {
                  setEdited("pen");
                  setPen(e.target.value);
                }}
                className={`${fieldClass} pl-12`}
              />
            </div>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs text-muted">
        {rate !== null && best ? (
          <>
            Calculado al mejor tipo de cambio del filtro activo:{" "}
            <span className="tnum font-semibold text-fg">{formatPen(rate)}</span>{" "}
            en <span className="font-semibold text-fg">{best.name}</span>.
          </>
        ) : (
          <>Sin cotizaciones disponibles para el filtro activo.</>
        )}
      </p>
    </section>
  );
}
