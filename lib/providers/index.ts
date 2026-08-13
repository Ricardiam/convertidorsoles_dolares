import type { Quote, RatesPayload } from "../types";
import { getSbs } from "./bcrp";
import { getBinanceP2P } from "./binance";
import { getRextie } from "./rextie";
import { getSunat } from "./sunat";

/**
 * Casas de cambio cuyo tipo de cambio NO tenemos por API pública.
 * Se listan como "sin datos" a propósito: preferimos una fila honesta
 * vacía antes que un número inventado en un sitio de cotizaciones.
 * Para activarlas hace falta su API de afiliados o autorización para scrapear.
 */
const PENDING: Quote[] = [
  {
    id: "kambista",
    name: "Kambista",
    kind: "digital",
    asset: "USD",
    buy: null,
    sell: null,
    hours: "L–V 9:00–18:30 · S 9:00–13:00",
    url: "https://kambista.com/",
    badges: ["Digital"],
    source: "Pendiente de integración",
    status: "unavailable",
    note: "Requiere API con token",
  },
  {
    id: "tkambio",
    name: "TKambio",
    kind: "digital",
    asset: "USD",
    buy: null,
    sell: null,
    hours: "L–V 9:00–18:00 · S 9:00–13:00",
    url: "https://tkambio.com/",
    badges: ["Digital"],
    source: "Pendiente de integración",
    status: "unavailable",
    note: "Requiere API con token",
  },
];

export async function getRates(): Promise<RatesPayload> {
  const results = await Promise.allSettled([
    getSunat(),
    getSbs(),
    getRextie(),
    getBinanceP2P("USDT"),
    getBinanceP2P("USDC"),
  ]);

  const quotes: Quote[] = results
    .filter(
      (r): r is PromiseFulfilledResult<Quote> => r.status === "fulfilled",
    )
    .map((r) => r.value);

  const degraded =
    results.some((r) => r.status === "rejected") ||
    quotes.some((q) => q.status === "unavailable");

  return {
    quotes: [...quotes, ...PENDING],
    updatedAt: new Date().toISOString(),
    degraded,
  };
}
