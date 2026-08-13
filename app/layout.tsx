import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dolarasolhoy.vercel.app"),
  title: {
    default: "Dólar hoy en Perú — Compara el tipo de cambio USD/PEN | DólarASolHoy",
    template: "%s | DólarASolHoy",
  },
  description:
    "Compara en un solo lugar el tipo de cambio del dólar en Perú: SUNAT oficial, casas de cambio digitales y cripto (USDT/USDC). Precios reales, calculadora y tendencia histórica del BCRP.",
  keywords: [
    "dolar hoy peru",
    "tipo de cambio",
    "dolar a sol",
    "USD PEN",
    "tipo de cambio sunat",
    "casas de cambio online peru",
  ],
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "DólarASolHoy",
    title: "Dólar hoy en Perú — Compara el tipo de cambio USD/PEN",
    description:
      "Precios reales de SUNAT, casas digitales y cripto. Encuentra dónde conviene cambiar.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0F14" },
    { media: "(prefers-color-scheme: light)", color: "#F7F9FB" },
  ],
};

/**
 * Se aplica el tema antes del primer paint para evitar el flash blanco.
 * Dark es el default explícito del producto, no el del sistema.
 */
const themeScript = `
(function(){
  try {
    var stored = localStorage.getItem('dash-theme');
    document.documentElement.setAttribute('data-theme', stored === 'light' ? 'light' : 'dark');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es-PE" data-theme="dark" className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
