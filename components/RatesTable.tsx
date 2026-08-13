"use client";

import { useMemo, useState } from "react";
import { KIND_LABEL, spreadOf } from "@/lib/format";
import type { Quote } from "@/lib/types";
import { Price, Skeleton } from "./Price";
import { ProviderMark } from "./ProviderMark";

type SortKey = "name" | "buy" | "sell" | "spread";
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; align: string }[] = [
  { key: "name", label: "Proveedor", align: "text-left" },
  { key: "buy", label: "Compra", align: "text-right" },
  { key: "sell", label: "Venta", align: "text-right" },
  { key: "spread", label: "Spread", align: "text-right" },
];

function valueOf(q: Quote, key: SortKey): number | string | null {
  if (key === "name") return q.name.toLowerCase();
  if (key === "spread") return spreadOf(q);
  return q[key];
}

export function RatesTable({
  quotes,
  loading,
}: {
  quotes: Quote[];
  loading: boolean;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "sell",
    dir: "asc",
  });

  const sorted = useMemo(() => {
    const list = [...quotes];
    list.sort((a, b) => {
      // Las filas sin datos siempre van al final, ordene como ordene.
      if (a.status !== b.status) return a.status === "ok" ? -1 : 1;

      const av = valueOf(a, sort.key);
      const bv = valueOf(b, sort.key);
      if (av === null) return 1;
      if (bv === null) return -1;

      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : av - (bv as number);
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [quotes, sort]);

  function toggleSort(key: SortKey) {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "name" ? "asc" : "asc" },
    );
  }

  return (
    <section id="comparador" aria-labelledby="tabla-title" className="scroll-mt-20">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="tabla-title" className="text-base font-bold">
          Comparador de proveedores
        </h2>
        <span className="text-xs text-faint">
          Ordena tocando una cabecera
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <caption className="sr-only">
            Tipo de cambio de compra y venta por proveedor
          </caption>
          <thead>
            <tr className="border-b border-line">
              {COLUMNS.map((col) => {
                const active = sort.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                    className={`${col.align} px-4 py-3 font-medium`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 text-xs uppercase tracking-wide transition-colors ${
                        active ? "text-fg" : "text-faint hover:text-muted"
                      }`}
                    >
                      {col.label}
                      <span aria-hidden="true" className={active ? "opacity-100" : "opacity-0"}>
                        {sort.dir === "asc" ? "↑" : "↓"}
                      </span>
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="px-4 py-3 text-left text-xs uppercase tracking-wide text-faint">
                Horario
              </th>
              <th scope="col" className="px-4 py-3 text-right text-xs uppercase tracking-wide text-faint">
                <span className="sr-only">Acción</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`sk-${i}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="h-7 w-7 rounded-lg" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><Skeleton className="ml-auto h-4 w-16" /></td>
                  <td className="px-4 py-3.5"><Skeleton className="ml-auto h-4 w-16" /></td>
                  <td className="px-4 py-3.5"><Skeleton className="ml-auto h-4 w-12" /></td>
                  <td className="px-4 py-3.5"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-3.5"><Skeleton className="ml-auto h-7 w-20 rounded-lg" /></td>
                </tr>
              ))}

            {!loading && sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <p className="font-semibold">Ningún proveedor coincide con el filtro</p>
                  <p className="mt-1 text-sm text-muted">
                    Activa otro activo o tipo de cambio en los chips de arriba.
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              sorted.map((q) => {
                const unavailable = q.status !== "ok";
                return (
                  <tr
                    key={q.id}
                    className={`border-b border-line transition-colors last:border-0 hover:bg-surface-2/60 ${
                      unavailable ? "opacity-60" : ""
                    }`}
                  >
                    <th scope="row" className="px-4 py-3.5 text-left font-normal">
                      <div className="flex items-center gap-2.5">
                        <ProviderMark id={q.id} name={q.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{q.name}</p>
                          <p className="text-xs text-faint">
                            {KIND_LABEL[q.kind]}
                            {q.reference && " · Referencial"}
                            {q.badges.includes("24/7") && " · 24/7"}
                          </p>
                        </div>
                      </div>
                    </th>

                    {unavailable ? (
                      <td colSpan={3} className="px-4 py-3.5 text-center text-xs text-faint">
                        {q.note ?? "Sin datos"}
                      </td>
                    ) : (
                      <>
                        <td className="px-4 py-3.5 text-right font-semibold text-buy">
                          <Price value={q.buy} />
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-sell">
                          <Price value={q.sell} />
                        </td>
                        <td className="tnum px-4 py-3.5 text-right text-muted">
                          {spreadOf(q) !== null ? spreadOf(q)!.toFixed(4) : "—"}
                        </td>
                      </>
                    )}

                    <td className="px-4 py-3.5 text-xs text-muted">{q.hours}</td>
                    <td className="px-4 py-3.5 text-right">
                      {q.url && (
                        <a
                          href={q.url}
                          target="_blank"
                          rel={
                            q.reference
                              ? "noopener noreferrer"
                              : "noopener noreferrer sponsored"
                          }
                          className="inline-block rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-fg transition-colors hover:border-buy/60 hover:bg-buy/10 hover:text-buy"
                        >
                          {unavailable ? "Ver sitio" : q.reference ? "Ver fuente" : "Cambiar"}
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-xs text-faint">
        Compra = lo que el proveedor te paga por tu dólar. Venta = lo que te cobra por vendértelo.
      </p>
    </section>
  );
}
