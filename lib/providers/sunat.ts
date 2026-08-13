import type { Quote } from "../types";
import { fetchJson, toNumber } from "./http";

interface SunatResponse {
  origen: string;
  compra: number;
  venta: number;
  moneda: string;
  fecha: string;
}

/**
 * Tipo de cambio oficial SUNAT. Es el que vale para efectos tributarios,
 * no el que consigues en la calle. TTL de 30 min: sólo cambia 1 vez al día
 * y la API gratuita rate-limitea con 429 si la consultas seguido.
 */
export async function getSunat(): Promise<Quote> {
  const base: Quote = {
    id: "sunat",
    name: "SUNAT (oficial)",
    kind: "sunat",
    asset: "USD",
    buy: null,
    sell: null,
    hours: "Publicación diaria",
    url: "https://www.sunat.gob.pe/cl-at-ittipcam/tcS01Alias",
    badges: ["Oficial", "Referencial"],
    source: "SUNAT vía apis.net.pe",
    status: "unavailable",
    reference: true,
  };

  try {
    const data = await fetchJson<SunatResponse>(
      "https://api.apis.net.pe/v1/tipo-cambio-sunat",
      { revalidate: 1800 },
    );
    const buy = toNumber(data.compra);
    const sell = toNumber(data.venta);
    if (buy === null || sell === null) throw new Error("respuesta sin valores");

    return {
      ...base,
      buy,
      sell,
      hours: `Vigente ${data.fecha}`,
      status: "ok",
    };
  } catch (err) {
    return { ...base, note: `No disponible (${(err as Error).message})` };
  }
}
