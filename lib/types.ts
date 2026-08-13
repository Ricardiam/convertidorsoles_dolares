export type Asset = "USD" | "USDT" | "USDC";

export type Kind = "sunat" | "digital" | "banco" | "cripto";

export interface Quote {
  id: string;
  name: string;
  kind: Kind;
  asset: Asset;
  /** Soles que el proveedor te PAGA por 1 dólar. Tú vendes tus dólares. */
  buy: number | null;
  /** Soles que el proveedor te COBRA por 1 dólar. Tú compras dólares. */
  sell: number | null;
  hours: string;
  url: string | null;
  badges: string[];
  /** Fuente citable, se muestra en la UI. */
  source: string;
  /**
   * true = tasa de referencia (SUNAT, promedio SBS). Se muestra en la tabla
   * pero queda fuera de "mejor para comprar/vender" y de la calculadora:
   * no es un sitio donde el usuario pueda cambiar de verdad.
   */
  reference?: boolean;
  status: "ok" | "unavailable";
  /** Motivo cuando status = "unavailable". */
  note?: string;
}

export interface RatesPayload {
  quotes: Quote[];
  updatedAt: string;
  /** true si alguna fuente falló y la tabla está incompleta. */
  degraded: boolean;
}

export interface HistoryPoint {
  date: string;
  value: number;
}

export interface HistoryPayload {
  days: number;
  points: HistoryPoint[];
  series: string;
  source: string;
}
