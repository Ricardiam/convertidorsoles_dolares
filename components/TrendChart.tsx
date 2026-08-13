"use client";

import { useEffect, useState } from "react";
import type { HistoryPayload } from "@/lib/types";
import { Skeleton } from "./Price";

const RANGES = [7, 30, 90];

const W = 800;
const H = 220;
const PAD = { top: 16, right: 8, bottom: 24, left: 8 };

function buildPath(values: number[], min: number, max: number) {
  const span = max - min || 1;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const points = values.map((v, i) => {
    const x = PAD.left + (i / Math.max(1, values.length - 1)) * innerW;
    const y = PAD.top + innerH - ((v - min) / span) * innerH;
    return [x, y] as const;
  });

  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${points[points.length - 1][0].toFixed(1)},${H - PAD.bottom} L${points[0][0].toFixed(1)},${H - PAD.bottom} Z`;
  return { line, area };
}

export function TrendChart() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/history?days=${days}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json: HistoryPayload) => {
        if (!cancelled) setData(json);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [days]);

  const values = data?.points.map((p) => p.value) ?? [];
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;
  const first = values[0];
  const last = values[values.length - 1];
  const change = values.length > 1 ? last - first : 0;
  const changePct = values.length > 1 && first ? (change / first) * 100 : 0;
  const up = change >= 0;

  return (
    <section id="tendencia" aria-labelledby="trend-title" className="scroll-mt-20 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="trend-title" className="text-base font-bold">
            Tendencia USD/PEN
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {data?.series ?? "Tipo de cambio bancario SBS"} · fuente {data?.source ?? "BCRP"}
          </p>
        </div>

        <div className="flex rounded-lg border border-line p-0.5" role="tablist" aria-label="Rango del gráfico">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={days === r}
              onClick={() => setDays(r)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                days === r ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {loading && <Skeleton className="mt-4 h-[220px] w-full rounded-xl" />}

      {!loading && error && (
        <div className="mt-4 rounded-xl border border-dashed border-line p-8 text-center">
          <p className="text-sm font-semibold">No se pudo cargar la serie histórica</p>
          <p className="mt-1 text-xs text-muted">
            La API del BCRP no respondió ({error}). Reintenta en unos minutos.
          </p>
        </div>
      )}

      {!loading && !error && values.length > 1 && (
        <>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="tnum text-3xl font-bold">S/ {last.toFixed(3)}</span>
            <span className={`tnum text-sm font-semibold ${up ? "text-sell" : "text-buy"}`}>
              {up ? "▲" : "▼"} {Math.abs(change).toFixed(3)} ({changePct.toFixed(2)}%)
            </span>
            <span className="text-xs text-faint">en {days} días</span>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mt-3 h-[220px] w-full"
            role="img"
            aria-label={`Evolución del tipo de cambio en los últimos ${days} días: de ${first.toFixed(3)} a ${last.toFixed(3)} soles por dólar`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={up ? "rgb(244 63 94)" : "rgb(16 185 129)"} stopOpacity="0.28" />
                <stop offset="100%" stopColor={up ? "rgb(244 63 94)" : "rgb(16 185 129)"} stopOpacity="0" />
              </linearGradient>
            </defs>

            {(() => {
              const { line, area } = buildPath(values, min, max);
              return (
                <>
                  <path d={area} fill="url(#trend-fill)" />
                  <path
                    d={line}
                    fill="none"
                    stroke={up ? "rgb(244 63 94)" : "rgb(16 185 129)"}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              );
            })()}
          </svg>

          <div className="mt-1 flex justify-between text-xs text-faint">
            <span className="tnum">{data?.points[0]?.date}</span>
            <span className="tnum">
              mín {min.toFixed(3)} · máx {max.toFixed(3)}
            </span>
            <span className="tnum">{data?.points[data.points.length - 1]?.date}</span>
          </div>
        </>
      )}
    </section>
  );
}
