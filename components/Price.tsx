"use client";

import { useEffect, useRef, useState } from "react";
import { formatPen } from "@/lib/format";

type Props = {
  value: number | null;
  decimals?: number;
  prefix?: string;
  className?: string;
  /** Desactiva el flash en sitios donde distraería (ticker). */
  flash?: boolean;
};

/**
 * Precio con tabular-nums (los dígitos no se mueven al refrescar) y un
 * flash verde/rojo de 900ms cuando el valor cambia respecto al anterior.
 */
export function Price({
  value,
  decimals = 4,
  prefix = "S/",
  className = "",
  flash = true,
}: Props) {
  const prev = useRef<number | null>(null);
  const [dir, setDir] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    if (!flash || value === null) {
      prev.current = value;
      return;
    }
    if (prev.current !== null && prev.current !== value) {
      setDir(value > prev.current ? "up" : "down");
      const t = setTimeout(() => setDir(null), 900);
      prev.current = value;
      return () => clearTimeout(t);
    }
    prev.current = value;
  }, [value, flash]);

  const anim =
    dir === "up"
      ? "animate-flash-up"
      : dir === "down"
        ? "animate-flash-down"
        : "";

  return (
    <span
      className={`tnum inline-block rounded px-1 -mx-1 ${anim} ${className}`}
    >
      {prefix ? `${prefix} ` : ""}
      {formatPen(value, decimals)}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block overflow-hidden rounded bg-surface-2 ${className}`}
    >
      <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </span>
  );
}
