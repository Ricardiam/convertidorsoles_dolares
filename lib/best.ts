import { spreadOf } from "./format";
import type { Quote } from "./types";
import type { Filters } from "@/components/FilterChips";

export function applyFilters(quotes: Quote[], filters: Filters): Quote[] {
  return quotes.filter(
    (q) => filters.assets.includes(q.asset) && filters.kinds.includes(q.kind),
  );
}

/** Sólo proveedores donde el usuario puede cambiar realmente. */
const usable = (quotes: Quote[]) =>
  quotes.filter((q) => q.status === "ok" && !q.reference);

/** Dónde comprar dólares más barato: el menor precio de venta. */
export function bestToBuy(quotes: Quote[]): Quote | null {
  const list = usable(quotes).filter((q) => q.sell !== null);
  if (!list.length) return null;
  return list.reduce((a, b) => (b.sell! < a.sell! ? b : a));
}

/** Dónde te pagan más por tus dólares: el mayor precio de compra. */
export function bestToSell(quotes: Quote[]): Quote | null {
  const list = usable(quotes).filter((q) => q.buy !== null);
  if (!list.length) return null;
  return list.reduce((a, b) => (b.buy! > a.buy! ? b : a));
}

export function lowestSpread(quotes: Quote[]): Quote | null {
  const list = usable(quotes).filter((q) => spreadOf(q) !== null);
  if (!list.length) return null;
  return list.reduce((a, b) => (spreadOf(b)! < spreadOf(a)! ? b : a));
}
