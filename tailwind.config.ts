import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        "accent-green": "#22c55e",
        "accent-red": "#ef4444",
        "accent-blue": "#3b82f6",
        "accent-yellow": "#eab308",
        surface: {
          50: "#0b0f16",
          100: "#111827",
          200: "#1f2937",
          300: "#273448",
          400: "#364152",
          500: "#3f4c5f"
        }
      }
    }
  },
  plugins: []
};

export default config;
