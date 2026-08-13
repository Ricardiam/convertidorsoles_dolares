# DólarASolHoy

Comparador de tipo de cambio USD/PEN para Perú. Next.js (App Router) + Tailwind.

Producción: https://dolarasolhoy.vercel.app

```bash
npm install
npm run dev
```

## Principio del proyecto

**Nunca se muestra un número inventado.** Un sitio de cotizaciones vive de su
credibilidad: si una fuente no responde, la fila se muestra vacía con el motivo,
no con un dato de relleno. Por eso `Quote.status` puede ser `"unavailable"` y la
UI lo trata como estado de primera clase.

## Fuentes de datos

Todas son públicas y sin API key. Cada una vive en `lib/providers/`.

| Fuente | Qué aporta | Endpoint | TTL |
|---|---|---|---|
| SUNAT | Tipo de cambio oficial (tributario) | `api.apis.net.pe/v1/tipo-cambio-sunat` | 30 min |
| BCRP | Promedio bancario SBS + serie histórica | `estadisticas.bcrp.gob.pe` series `PD04639PD` / `PD04640PD` | 1 h |
| Rextie | Casa de cambio digital | `app.rextie.com/api/v1/fxrates/rate/` (POST) | 2 min |
| Binance P2P | USDT y USDC contra PEN, 24/7 | `p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search` (POST) | 2 min |

Notas operativas:

- **SUNAT rate-limita.** La API gratuita devuelve `429` si se consulta seguido;
  de ahí el TTL de 30 minutos. Solo cambia una vez por día hábil.
- **El BCRP tiene un WAF** que ocasionalmente responde con un reto HTML en vez de
  JSON. `fetchJson` reintenta, y el reintento va con `cache: "no-store"` para no
  dejar la respuesta mala cacheada durante toda la ventana de TTL.
- **Binance P2P** descarta anuncios con menos de 100 de stock: su precio se ve
  bonito pero no es alcanzable.

### Tasas referenciales vs. transables

SUNAT y el promedio SBS llevan `reference: true`. Aparecen en la tabla como
contexto, pero quedan **fuera** de las tarjetas "mejor para comprar/vender" y de
la calculadora: no son sitios donde el usuario pueda cambiar de verdad.

### Casas de cambio pendientes

Kambista y TKambio están declaradas en `lib/providers/index.ts` con
`status: "unavailable"` porque sus endpoints exigen token. Para activarlas hace
falta su API de afiliados (que además resuelve la monetización) o autorización
explícita para scrapear. Revisa sus términos de uso antes.

## Cómo agregar un proveedor

1. Crea `lib/providers/tuproveedor.ts` que exporte una función `Promise<Quote>`.
2. Devuelve siempre un `Quote`: ante error, uno con `status: "unavailable"` y
   `note` explicando por qué. No lances la excepción hacia arriba.
3. Regístralo en el `Promise.allSettled` de `lib/providers/index.ts`.

Semántica de los campos, que es fácil de invertir:

- `buy` — soles que el proveedor **te paga** por 1 dólar (tú vendes).
- `sell` — soles que el proveedor **te cobra** por 1 dólar (tú compras).

## Estructura

```
app/
  layout.tsx          metadata SEO, fuente, script anti-flash de tema
  page.tsx            shell servidor (FAQ + footer son SSR para SEO)
  globals.css         tokens de color en CSS variables
  api/rates/          cotizaciones en vivo
  api/history/        serie histórica del BCRP (7/30/90 días)
components/           UI; Dashboard.tsx orquesta el estado cliente
lib/providers/        un archivo por fuente de datos
```

## Decisiones de UI

- **Dark por defecto**, con toggle. Los tokens viven en `:root` /
  `:root[data-theme="light"]`; ningún componente lleva clases `dark:`.
- **`tabular-nums` en todo precio** (clase `.tnum`) para que los dígitos no
  bailen al refrescar, más un flash verde/rojo de 900 ms cuando el valor cambia.
- **La calculadora va primero en móvil** (orden del grid), porque es lo que la
  gente realmente usa; en desktop queda sticky en la columna derecha.
- **La publicidad va debajo de la tabla**, nunca sobre el hero. Ver
  `components/AdSlot.tsx`.
- **Skeletons, nunca "S/ --"** ni texto de carga pelado.

## Despliegue

El proyecto de Vercel `dolarasolhoy` estaba desplegado como sitio estático suelto
(sin conexión a este repo). Para que estos cambios lleguen a producción hay que
conectar el repo de GitHub al proyecto en Vercel, o desplegar con `vercel --prod`.
Framework: Next.js (autodetectado).

## Aviso

Información referencial. Los precios provienen de fuentes públicas y no
constituyen una oferta ni asesoría financiera.
