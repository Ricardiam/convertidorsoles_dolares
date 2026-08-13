/**
 * Espacio publicitario. Va SIEMPRE debajo de la tabla: lo primero que ve
 * el usuario no puede ser un placeholder de anuncio.
 * Para activarlo, reemplaza el contenido por el bloque <ins> de AdSense.
 */
export function AdSlot({ label = "Espacio publicitario" }: { label?: string }) {
  return (
    <aside
      aria-label="Publicidad"
      className="grid min-h-[90px] place-items-center rounded-2xl border border-dashed border-line bg-surface/50 text-xs text-faint"
    >
      {label}
    </aside>
  );
}
