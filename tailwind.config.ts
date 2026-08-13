import type { Config } from "tailwindcss";

/**
 * Todos los colores salen de CSS variables definidas en globals.css.
 * Así el toggle de tema cambia un solo atributo (`data-theme`) y no
 * hay que duplicar clases `dark:` por todo el árbol.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        fg: "rgb(var(--fg) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        faint: "rgb(var(--faint) / <alpha-value>)",
        buy: "rgb(var(--buy) / <alpha-value>)",
        sell: "rgb(var(--sell) / <alpha-value>)",
        accent: "rgb(var(--buy) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
      keyframes: {
        "flash-up": {
          "0%": { backgroundColor: "rgb(var(--buy) / 0.22)" },
          "100%": { backgroundColor: "rgb(var(--buy) / 0)" },
        },
        "flash-down": {
          "0%": { backgroundColor: "rgb(var(--sell) / 0.22)" },
          "100%": { backgroundColor: "rgb(var(--sell) / 0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.35", transform: "scale(0.82)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "flash-up": "flash-up 900ms ease-out",
        "flash-down": "flash-down 900ms ease-out",
        marquee: "marquee var(--marquee-duration, 45s) linear infinite",
        "pulse-dot": "pulse-dot 1.8s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
