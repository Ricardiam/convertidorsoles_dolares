"use client";

import { useMemo, useState } from "react";
import { applyFilters } from "@/lib/best";
import { useRates } from "@/lib/useRates";
import { AdSlot } from "./AdSlot";
import { BestCards } from "./BestCards";
import { Calculator } from "./Calculator";
import { CommandPalette } from "./CommandPalette";
import { FilterChips, type Filters } from "./FilterChips";
import { Header } from "./Header";
import { RatesTable } from "./RatesTable";
import { Ticker } from "./Ticker";
import { TrendChart } from "./TrendChart";

const DEFAULT_FILTERS: Filters = {
  assets: ["USD", "USDT", "USDC"],
  kinds: ["sunat", "digital", "banco", "cripto"],
};

export function Dashboard() {
  const { data, error, loading } = useRates();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const quotes = data?.quotes ?? [];
  const visible = useMemo(() => applyFilters(quotes, filters), [quotes, filters]);

  return (
    <>
      <Header
        updatedAt={data?.updatedAt ?? null}
        stale={Boolean(error)}
        onOpenSearch={() => setPaletteOpen(true)}
      />
      <Ticker quotes={quotes} loading={loading} />

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <section className="py-7">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dólar hoy en Perú
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Compara el tipo de cambio real de SUNAT, casas digitales y cripto en un
            solo lugar, y calcula cuánto recibes antes de cambiar.
          </p>

          <div className="mt-5">
            <FilterChips filters={filters} onChange={setFilters} />
          </div>

          {error && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-sell/40 bg-sell/10 px-3 py-2 text-xs text-sell"
            >
              No se pudo refrescar la cotización ({error}). Se muestra el último dato
              recibido.
            </p>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* min-w-0: sin esto la tabla ancha estira la columna del grid y
              aparece scroll horizontal en toda la página. */}
          {/* En móvil la calculadora va primero: es lo que la gente realmente usa. */}
          <div className="order-2 flex min-w-0 flex-col gap-6 lg:order-1">
            <BestCards quotes={visible} loading={loading} />
            <RatesTable quotes={visible} loading={loading} />
            <AdSlot />
            <TrendChart />
          </div>

          <div className="order-1 lg:order-2">
            <div className="lg:sticky lg:top-20">
              <Calculator quotes={visible} loading={loading} />
            </div>
          </div>
        </div>
      </main>

      <CommandPalette
        quotes={quotes}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
      />
    </>
  );
}
