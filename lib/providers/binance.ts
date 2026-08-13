import type { Asset, Quote } from "../types";
import { fetchJson, toNumber } from "./http";

interface P2PResponse {
  data: Array<{
    adv: {
      price: string;
      surplusAmount: string;
      minSingleTransAmount: string;
    };
  }>;
}

const P2P_URL =
  "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search";

/**
 * `tradeType: "BUY"` lista anuncios donde el usuario COMPRA cripto
 * (es decir, el precio que te cobran → nuestra "venta").
 * `tradeType: "SELL"` es el precio al que te compran → nuestra "compra".
 */
async function bestPrice(
  asset: Asset,
  tradeType: "BUY" | "SELL",
): Promise<number | null> {
  const data = await fetchJson<P2PResponse>(P2P_URL, {
    method: "POST",
    revalidate: 120,
    body: {
      asset,
      fiat: "PEN",
      tradeType,
      page: 1,
      rows: 10,
      payTypes: [],
      publisherType: null,
    },
  });

  // Descarta anuncios con poco stock: su precio no es alcanzable de verdad.
  const prices = data.data
    .filter((a) => (toNumber(a.adv.surplusAmount) ?? 0) >= 100)
    .map((a) => toNumber(a.adv.price))
    .filter((p): p is number => p !== null);

  if (!prices.length) return null;
  // Mejor precio para el usuario: el más barato al comprar, el más alto al vender.
  return tradeType === "BUY" ? Math.min(...prices) : Math.max(...prices);
}

export async function getBinanceP2P(asset: "USDT" | "USDC"): Promise<Quote> {
  const base: Quote = {
    id: `binance-${asset.toLowerCase()}`,
    name: `Binance P2P ${asset}`,
    kind: "cripto",
    asset,
    buy: null,
    sell: null,
    hours: "24/7",
    url: `https://p2p.binance.com/es/trade/all-payments/${asset}?fiat=PEN`,
    badges: ["24/7", "P2P"],
    source: "Binance P2P (mejor anuncio con stock)",
    status: "unavailable",
  };

  try {
    const [sell, buy] = await Promise.all([
      bestPrice(asset, "BUY"),
      bestPrice(asset, "SELL"),
    ]);
    if (buy === null && sell === null) throw new Error("sin anuncios");
    return { ...base, buy, sell, status: "ok" };
  } catch (err) {
    return { ...base, note: `No disponible (${(err as Error).message})` };
  }
}
