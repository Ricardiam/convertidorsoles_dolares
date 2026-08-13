const FAQ = [
  {
    q: "¿A cuánto está el dólar hoy en Perú?",
    a: "El precio depende de dónde cambies. El tipo de cambio oficial SUNAT sirve para efectos tributarios y contables, mientras que las casas de cambio digitales y el mercado cripto suelen ofrecer precios más convenientes para el público. En la tabla de arriba verás las cotizaciones de compra y venta actualizadas de cada proveedor.",
  },
  {
    q: "¿Cuál es la diferencia entre compra y venta?",
    a: "La compra es el precio al que el proveedor te paga por cada dólar que tú le entregas. La venta es el precio que te cobra por cada dólar que te entrega. La diferencia entre ambos se llama spread y es, en la práctica, el margen del proveedor: mientras menor sea, mejor para ti.",
  },
  {
    q: "¿Qué es el tipo de cambio SUNAT y cuándo debo usarlo?",
    a: "Es el tipo de cambio oficial publicado por la Superintendencia Nacional de Aduanas y de Administración Tributaria. Se usa para declarar operaciones en moneda extranjera ante la administración tributaria, emitir comprobantes y llevar contabilidad. No es el precio al que vas a cambiar en la calle ni en una casa de cambio.",
  },
  {
    q: "¿Dónde conviene cambiar dólares a soles en Perú?",
    a: "Generalmente las casas de cambio digitales ofrecen mejor tipo de cambio que los bancos porque tienen menos costos operativos. El mercado cripto P2P (USDT y USDC) puede dar precios competitivos y opera 24/7, pero exige más pasos y conocimiento. Compara el spread y el horario antes de decidir.",
  },
  {
    q: "¿Con qué frecuencia se actualizan los precios?",
    a: "Las cotizaciones de casas digitales y cripto se actualizan cada minuto. El tipo de cambio SUNAT se publica una vez por día hábil. El gráfico de tendencia usa la serie oficial del Banco Central de Reserva del Perú, que se actualiza diariamente.",
  },
  {
    q: "¿Estos precios son garantizados?",
    a: "No. Son precios referenciales tomados de fuentes públicas en el momento de la consulta. El tipo de cambio final lo define el proveedor al momento de cerrar tu operación y puede variar según el monto, tu tipo de cuenta o promociones vigentes.",
  },
];

export function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h2 id="faq-title" className="mb-3 text-base font-bold">
        Preguntas frecuentes sobre el dólar en Perú
      </h2>

      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {FAQ.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold transition-colors hover:bg-surface-2/50">
              {item.q}
              <span
                aria-hidden="true"
                className="shrink-0 text-lg font-normal text-muted transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
