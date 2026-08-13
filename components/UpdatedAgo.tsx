"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

export function UpdatedAgo({
  updatedAt,
  stale,
}: {
  updatedAt: string | null;
  stale?: boolean;
}) {
  const [, tick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const dotColor = stale ? "bg-sell" : "bg-buy";

  return (
    <span
      className="inline-flex items-center gap-2 text-xs text-muted"
      // El texto cambia cada segundo: se anuncia sólo cuando el usuario lo busca.
      aria-live="off"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${dotColor} animate-pulse-dot`}
        />
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
      </span>
      {updatedAt ? (
        <>Actualizado {timeAgo(updatedAt)}</>
      ) : (
        <>Conectando…</>
      )}
    </span>
  );
}
