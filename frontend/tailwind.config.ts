import type { Config } from "tailwindcss";

// Colour tokens point at the CSS variables in globals.css (:root), which hold
// the exact values from the design.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        line: "var(--line)",
        paper: "var(--paper)",
        sand: "var(--sand)",
      },
      fontFamily: {
        hubot: ["var(--font-hubot)", "var(--font-mona)", "system-ui", "sans-serif"],
        mona: ["var(--font-mona)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
