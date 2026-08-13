import type { Quote } from "../types";
import { fetchJson, toNumber } from "./http";

interface RextieResponse {
  fx_rate_buy: string; // soles que Rextie te paga por 1 USD
  fx_rate_sell: string; // soles que Rextie te cobra por 1 USD
  valid_until: string;
}

/**
 * Endpoint público de cotización que usa la propia web de Rextie.
 * Devuelve el tipo de cambio para un monto dado: cotizamos 1000 USD
 * porque debajo de cierto monto algunas casas aplican margen distinto.
 */
export async function getRextie(): Promise<Quote> {
  const base: Quote = {
    id: "rextie",
    name: "Rextie",
    kind: "digital",
    asset: "USD",
    buy: null,
    sell: null,
    hours: "L–V 9:00–18:00 · S 9:00–13:00",
    url: "https://www.rextie.com/",
    badges: ["Digital", "SBS"],
    source: "API pública de Rextie",
    status: "unavailable",
  };

  try {
    const data = await fetchJson<RextieResponse>(
      "https://app.rextie.com/api/v1/fxrates/rate/",
      {
        method: "POST",
        revalidate: 120,
        headers: {
          Origin: "https://www.rextie.com",
          Referer: "https://www.rextie.com/",
          "rextie-country": "pe",
          "rextie-language": "es",
          "rextie-app-platform": "rextie-web",
        },
        body: {
          source_currency: "USD",
          source_amount: 1000,
          target_currency: "PEN",
        },
      },
    );

    const buy = toNumber(data.fx_rate_buy);
    const sell = toNumber(data.fx_rate_sell);
    if (buy === null || sell === null) throw new Error("respuesta sin valores");

    return { ...base, buy, sell, status: "ok" };
  } catch (err) {
    return { ...base, note: `No disponible (${(err as Error).message})` };
  }
}
