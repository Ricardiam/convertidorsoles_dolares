import type { HistoryPayload, HistoryPoint, Quote } from "../types";
import { fetchJson } from "./http";

interface BcrpResponse {
  periods: Array<{ name: string; values: string[] }>;
}

/** Series oficiales del BCRP: tipo de cambio bancario SBS (S/ por US$). */
const SERIES_BUY = "PD04639PD";
const SERIES = "PD04640PD";

const MONTHS: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12,
};

/** BCRP devuelve "11.Aug.26"; lo pasamos a "2026-08-11". */
function parsePeriod(name: string): string | null {
  const [dd, mon, yy] = name.split(".");
  const month = MONTHS[mon];
  if (!month || !dd || !yy) return null;
  const year = 2000 + Number(yy);
  return `${year}-${String(month).padStart(2, "0")}-${dd.padStart(2, "0")}`;
}

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

/**
 * Descarga una serie y descarta los "n.d." (feriados y días sin publicación).
 * El BCRP bloquea las peticiones multi-serie, así que cada serie va aparte.
 */
async function fetchSeries(
  series: string,
  start: string,
  end: string,
): Promise<HistoryPoint[]> {
  const data = await fetchJson<BcrpResponse>(
    `https://estadisticas.bcrp.gob.pe/estadisticas/series/api/${series}/json/${start}/${end}/ing`,
    // El BCRP tiene un WAF que a veces responde con un reto HTML: reintentar.
    { revalidate: 3600, timeoutMs: 12000, retries: 2 },
  );

  const points: HistoryPoint[] = [];
  for (const period of data.periods ?? []) {
    const date = parsePeriod(period.name);
    const raw = period.values?.[0];
    if (!date || !raw || raw === "n.d.") continue;
    const value = parseFloat(raw);
    if (Number.isFinite(value)) points.push({ date, value });
  }
  return points;
}

/**
 * Tipo de cambio del sistema bancario (SBS) publicado por el BCRP.
 * Es la fila oficial confiable del comparador: la API gratuita de SUNAT
 * devuelve 429 con facilidad, ésta no.
 */
export async function getSbs(): Promise<Quote> {
  const base: Quote = {
    id: "sbs",
    name: "Sistema bancario (SBS)",
    kind: "banco",
    asset: "USD",
    buy: null,
    sell: null,
    hours: "Publicación diaria",
    url: "https://www.bcrp.gob.pe/estadisticas/tipo-de-cambio.html",
    badges: ["Oficial", "Promedio"],
    source: "BCRP, series PD04639PD / PD04640PD",
    status: "unavailable",
    reference: true,
  };

  try {
    const start = isoDaysAgo(15);
    const end = isoDaysAgo(0);
    const [buys, sells] = await Promise.all([
      fetchSeries(SERIES_BUY, start, end),
      fetchSeries(SERIES, start, end),
    ]);

    const lastBuy = buys.at(-1);
    const lastSell = sells.at(-1);
    if (!lastBuy || !lastSell) throw new Error("serie vacía");

    return {
      ...base,
      buy: lastBuy.value,
      sell: lastSell.value,
      hours: `Vigente ${lastSell.date}`,
      status: "ok",
    };
  } catch (err) {
    return { ...base, note: `No disponible (${(err as Error).message})` };
  }
}

/**
 * Histórico oficial del Banco Central de Reserva del Perú.
 * Se pide un rango más ancho que `days` porque la serie sólo tiene
 * días hábiles y trae "n.d." en feriados.
 */
export async function getHistory(days: number): Promise<HistoryPayload> {
  const points = await fetchSeries(
    SERIES,
    isoDaysAgo(Math.round(days * 1.6) + 10),
    isoDaysAgo(0),
  );

  const cutoff = isoDaysAgo(days);
  const windowed = points.filter((p) => p.date >= cutoff);

  return {
    days,
    // Si el recorte deja muy pocos puntos, devolvemos los últimos disponibles.
    points: windowed.length >= 3 ? windowed : points.slice(-Math.max(3, days)),
    series: "Tipo de cambio bancario SBS — venta (S/ por US$)",
    source: "BCRP",
  };
}
