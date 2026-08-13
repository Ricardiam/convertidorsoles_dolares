const TINTS: Record<string, string> = {
  sunat: "bg-sky-500/15 text-sky-400",
  rextie: "bg-indigo-500/15 text-indigo-400",
  kambista: "bg-amber-500/15 text-amber-400",
  tkambio: "bg-teal-500/15 text-teal-400",
  "binance-usdt": "bg-yellow-500/15 text-yellow-500",
  "binance-usdc": "bg-blue-500/15 text-blue-400",
};

/**
 * Marca del proveedor. Se usa la inicial en vez de logos remotos:
 * no dependemos de assets de terceros ni de sus condiciones de uso.
 */
export function ProviderMark({
  id,
  name,
  size = "md",
}: {
  id: string;
  name: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm";
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-lg font-black ${dim} ${
        TINTS[id] ?? "bg-surface-2 text-muted"
      }`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
