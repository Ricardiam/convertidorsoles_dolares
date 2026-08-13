"use client";

import type { Asset, Kind } from "@/lib/types";

const ASSETS: Asset[] = ["USD", "USDT", "USDC"];
const KINDS: { value: Kind; label: string }[] = [
  { value: "sunat", label: "SUNAT" },
  { value: "digital", label: "Digital" },
  { value: "banco", label: "Banco" },
  { value: "cripto", label: "Cripto" },
];

export interface Filters {
  assets: Asset[];
  kinds: Kind[];
}

function Chip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`Filtro ${label}`}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? "border-buy/60 bg-buy/15 text-buy"
          : "border-line bg-surface text-muted hover:text-fg"
      }`}
    >
      {label}
    </button>
  );
}

export function FilterChips({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  // Multiselección: quitar el último activo dejaría la tabla vacía, así que
  // se ignora ese clic en lugar de mostrar una pantalla en blanco.
  function toggle<T>(list: T[], value: T): T[] {
    if (list.includes(value)) {
      return list.length === 1 ? list : list.filter((v) => v !== value);
    }
    return [...list, value];
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-faint">
          Activo
        </span>
        {ASSETS.map((a) => (
          <Chip
            key={a}
            label={a}
            active={filters.assets.includes(a)}
            onClick={() => onChange({ ...filters, assets: toggle(filters.assets, a) })}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-faint">
          Tipo
        </span>
        {KINDS.map((k) => (
          <Chip
            key={k.value}
            label={k.label}
            active={filters.kinds.includes(k.value)}
            onClick={() => onChange({ ...filters, kinds: toggle(filters.kinds, k.value) })}
          />
        ))}
      </div>
    </div>
  );
}
