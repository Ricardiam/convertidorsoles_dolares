"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatPen, KIND_LABEL } from "@/lib/format";
import type { Quote } from "@/lib/types";

type Item = {
  id: string;
  label: string;
  hint: string;
  run: () => void;
};

export function CommandPalette({
  quotes,
  open,
  onOpenChange,
}: {
  quotes: Quote[];
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(() => {
    const scrollTo = (id: string) => () => {
      onOpenChange(false);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const sections: Item[] = [
      { id: "s-calc", label: "Ir a la calculadora", hint: "Sección", run: scrollTo("calculadora") },
      { id: "s-table", label: "Ir a la tabla comparadora", hint: "Sección", run: scrollTo("comparador") },
      { id: "s-chart", label: "Ir a la tendencia", hint: "Sección", run: scrollTo("tendencia") },
      { id: "s-faq", label: "Ir a preguntas frecuentes", hint: "Sección", run: scrollTo("faq") },
    ];

    const providers: Item[] = quotes.map((q) => ({
      id: `q-${q.id}`,
      label: q.name,
      hint:
        q.status === "ok"
          ? `${KIND_LABEL[q.kind]} · compra ${formatPen(q.buy)} · venta ${formatPen(q.sell)}`
          : `${KIND_LABEL[q.kind]} · sin datos`,
      run: scrollTo("comparador"),
    }));

    return [...providers, ...sections];
  }, [quotes, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  // Cmd+K / Ctrl+K abre y cierra desde cualquier parte de la página.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Buscador"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, filtered.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              filtered[active]?.run();
            }
          }}
          placeholder="Busca una casa de cambio o una sección…"
          aria-label="Buscar"
          className="w-full border-b border-line bg-transparent px-4 py-3.5 text-sm text-fg outline-none placeholder:text-faint"
        />
        <ul className="max-h-80 overflow-y-auto py-1" role="listbox">
          {filtered.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-muted">
              Sin resultados para “{query}”
            </li>
          )}
          {filtered.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={item.run}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm ${
                  i === active ? "bg-surface-2 text-fg" : "text-muted"
                }`}
              >
                <span className="font-medium">{item.label}</span>
                <span className="tnum shrink-0 text-xs text-faint">{item.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
