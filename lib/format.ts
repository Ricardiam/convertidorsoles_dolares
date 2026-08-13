import type { Quote } from "./types";

export function formatPen(value: number | null, decimals = 4): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals);
}

export function formatMoney(value: number, currency: "PEN" | "USD"): string {
  const symbol = currency === "PEN" ? "S/" : "$";
  return `${symbol} ${value.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Diferencia venta − compra. Cuanto menor, mejor para el usuario. */
export function spreadOf(q: Quote): number | null {
  if (q.buy === null || q.sell === null) return null;
  return q.sell - q.buy;
}

export function spreadPct(q: Quote): number | null {
  const s = spreadOf(q);
  if (s === null || !q.buy) return null;
  return (s / q.buy) * 100;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const diff = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (diff < 60) return `hace ${diff}s`;
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`;
  return `hace ${Math.floor(diff / 86400)} d`;
}

export const KIND_LABEL: Record<Quote["kind"], string> = {
  sunat: "SUNAT",
  digital: "Digital",
  banco: "Banco",
  cripto: "Cripto",
};
