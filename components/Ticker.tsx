"use client";

import { useEffect, useRef, useState } from "react";
import { formatPen } from "@/lib/format";
import type { Quote } from "@/lib/types";
import { Skeleton } from "./Price";

type Dir = "up" | "down" | "flat";

/** Guarda el valor del poll anterior para dibujar la flecha de variación. */
function useDirections(quotes: Quote[]): Record<string, Dir> {
  const prev = useRef<Record<string, number>>({});
  const [dirs, setDirs] = useState<Record<string, Dir>>({});

  useEffect(() => {
    const next: Record<string, Dir> = {};
    for (const q of quotes) {
      if (q.sell === null) continue;
      const before = prev.current[q.id];
      next[q.id] =
        before === undefined || before === q.sell
          ? "flat"
          : q.sell > before
            ? "up"
            : "down";
      prev.current[q.id] = q.sell;
    }
    setDirs(next);
  }, [quotes]);

  return dirs;
}

function Arrow({ dir }: { dir: Dir }) {
  if (dir === "flat") {
    return <span className="text-faint" aria-hidden="true">→</span>;
  }
  return (
    <span className={dir === "up" ? "text-sell" : "text-buy"} aria-hidden="true">
      {dir === "up" ? "▲" : "▼"}
    </span>
  );
}

export function Ticker({ quotes, loading }: { quotes: Quote[]; loading: boolean }) {
  const dirs = useDirections(quotes);
  const live = quotes.filter((q) => q.status === "ok" && q.sell !== null);

  if (loading && !live.length) {
    return (
      <div className="overflow-hidden border-b border-line bg-surface/60">
        <div className="mx-auto flex max-w-6xl gap-6 px-4 py-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-36 shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (!live.length) return null;

  // Se duplica la lista para que el marquee cierre sin salto visible.
  const loop = [...live, ...live];

  return (
    <div
      className="marquee-mask overflow-hidden border-b border-line bg-surface/60"
      aria-label="Cotizaciones en vivo"
      role="region"
    >
      <div
        className="flex w-max animate-marquee gap-8 py-2.5"
        style={{ ["--marquee-duration" as string]: `${Math.max(28, live.length * 9)}s` }}
      >
        {loop.map((q, i) => (
          <div
            key={`${q.id}-${i}`}
            className="flex shrink-0 items-center gap-2 text-xs"
            aria-hidden={i >= live.length}
          >
            <span className="font-semibold text-muted">{q.name}</span>
            <span className="tnum text-fg">
              {formatPen(q.buy, 3)} / {formatPen(q.sell, 3)}
            </span>
            <Arrow dir={dirs[q.id] ?? "flat"} />
          </div>
        ))}
      </div>
    </div>
  );
}
