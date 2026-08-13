"use client";

import { ThemeToggle } from "./ThemeToggle";
import { UpdatedAgo } from "./UpdatedAgo";

const NAV = [
  { href: "#comparador", label: "Comparar" },
  { href: "#calculadora", label: "Calculadora" },
  { href: "#tendencia", label: "Gráficos" },
];

export function Header({
  updatedAt,
  stale,
  onOpenSearch,
}: {
  updatedAt: string | null;
  stale: boolean;
  onOpenSearch: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <a href="#" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-buy text-sm font-black text-bg">
            S/
          </span>
          <span className="hidden sm:inline">DólarASolHoy</span>
        </a>

        <nav aria-label="Principal" className="ml-2 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden lg:block">
            <UpdatedAgo updatedAt={updatedAt} stale={stale} />
          </span>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Abrir buscador"
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-faint transition-colors hover:text-muted"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <span className="hidden sm:inline">Buscar</span>
            <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-sans text-[10px] sm:inline">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />
        </div>
      </div>

      <div className="border-t border-line px-4 py-1.5 lg:hidden">
        <UpdatedAgo updatedAt={updatedAt} stale={stale} />
      </div>
    </header>
  );
}
