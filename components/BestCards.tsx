"use client";

import { bestToBuy, bestToSell, lowestSpread } from "@/lib/best";
import { spreadOf, spreadPct } from "@/lib/format";
import type { Quote } from "@/lib/types";
import { Price, Skeleton } from "./Price";
import { ProviderMark } from "./ProviderMark";

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
      {children}
    </span>
  );
}

function Card({
  title,
  caption,
  quote,
  value,
  tone,
  loading,
}: {
  title: string;
  caption: string;
  quote: Quote | null;
  value: number | null;
  tone: "buy" | "sell" | "neutral";
  loading: boolean;
}) {
  const accent =
    tone === "buy" ? "text-buy" : tone === "sell" ? "text-sell" : "text-fg";

  if (loading) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-4 h-9 w-36" />
        <Skeleton className="mt-4 h-7 w-32" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-faint">
          {title}
        </p>
        <p className="mt-4 text-sm text-muted">
          Ningún proveedor del filtro actual tiene datos disponibles.
        </p>
      </div>
    );
  }

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-faint">
            {title}
          </p>
          <p className="mt-0.5 text-[11px] text-faint">{caption}</p>
        </div>
        {quote.url && (
          <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5">
            →
          </span>
        )}
      </div>

      <p className={`mt-3 text-3xl font-bold ${accent}`}>
        <Price value={value} decimals={4} />
      </p>

      <div className="mt-4 flex items-center gap-2.5">
        <ProviderMark id={quote.id} name={quote.name} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{quote.name}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {quote.badges.map((b) => (
              <Badge key={b}>{b}</Badge>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const className =
    "group block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-muted/40";

  return quote.url ? (
    <a
      href={quote.url}
      target="_blank"
      rel={quote.reference ? "noopener noreferrer" : "noopener noreferrer sponsored"}
      className={className}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function BestCards({
  quotes,
  loading,
}: {
  quotes: Quote[];
  loading: boolean;
}) {
  const buy = bestToBuy(quotes);
  const sell = bestToSell(quotes);
  const spread = lowestSpread(quotes);
  const pct = spread ? spreadPct(spread) : null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        title="Mejor para comprar"
        caption="Precio más bajo al que te venden dólares"
        quote={buy}
        value={buy?.sell ?? null}
        tone="buy"
        loading={loading}
      />
      <Card
        title="Mejor para vender"
        caption="Precio más alto al que te compran dólares"
        quote={sell}
        value={sell?.buy ?? null}
        tone="sell"
        loading={loading}
      />
      <Card
        title="Menor spread"
        caption={pct !== null ? `Diferencia de ${pct.toFixed(2)}%` : "Diferencia compra-venta"}
        quote={spread}
        value={spread ? spreadOf(spread) : null}
        tone="neutral"
        loading={loading}
      />
    </div>
  );
}
