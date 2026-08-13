export function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-buy text-[11px] font-black text-bg">
            S/
          </span>
          DólarASolHoy
        </div>

        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
          <strong className="text-fg">Información referencial.</strong> Los tipos de
          cambio mostrados provienen de fuentes públicas (SUNAT, BCRP, APIs de las
          propias casas de cambio y anuncios de Binance P2P) y se muestran tal como
          las devuelven en el momento de la consulta. No constituyen una oferta ni
          asesoría financiera o de inversión. El precio final de tu operación lo
          define el proveedor. Verifica siempre en el sitio oficial antes de cambiar.
        </p>

        <p className="mt-4 text-xs text-faint">
          Fuentes: SUNAT · BCRP (serie PD04640PD) · Rextie · Binance P2P
        </p>

        <p className="mt-4 text-xs text-faint">
          © {new Date().getFullYear()} DólarASolHoy. Algunos enlaces a casas de
          cambio pueden ser de afiliado.
        </p>
      </div>
    </footer>
  );
}
