/**
 * Wrapper de fetch con timeout, cache de Next y reintento.
 * `revalidate` se elige por fuente: SUNAT cambia una vez al día y su API
 * gratuita devuelve 429 si la golpeas seguido, así que va con TTL alto.
 */
export async function fetchJson<T>(
  url: string,
  opts: {
    revalidate: number;
    method?: "GET" | "POST";
    headers?: Record<string, string>;
    body?: unknown;
    timeoutMs?: number;
    /** Intentos extra ante respuestas no-JSON (retos de WAF) o errores HTTP. */
    retries?: number;
  },
): Promise<T> {
  const attempts = (opts.retries ?? 0) + 1;
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 8000);

    try {
      const res = await fetch(url, {
        method: opts.method ?? "GET",
        headers: {
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (compatible; DolarASolHoy/1.0; +https://dolarasolhoy.vercel.app)",
          ...(opts.body ? { "Content-Type": "application/json" } : {}),
          ...opts.headers,
        },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: controller.signal,
        // El reintento evita la cache: si el primer intento trajo un reto del
        // WAF, cachearlo dejaría la fuente rota durante toda la ventana de TTL.
        ...(attempt === 0
          ? { next: { revalidate: opts.revalidate } }
          : { cache: "no-store" as const }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const text = await res.text();
      try {
        return JSON.parse(text) as T;
      } catch {
        throw new Error("respuesta no es JSON (posible bloqueo del origen)");
      }
    } catch (err) {
      lastError = err;
      if (attempt < attempts - 1) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export function toNumber(value: unknown): number | null {
  const n = typeof value === "string" ? parseFloat(value) : (value as number);
  return Number.isFinite(n) ? n : null;
}
