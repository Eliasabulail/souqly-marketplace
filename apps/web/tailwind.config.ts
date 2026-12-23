import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  // Product/shop gradient classes arrive as data from the API
  // (e.g. "from-indigo-500 to-purple-600"), so Tailwind's content scan
  // never sees them. Safelist the gradient stops sellers can pick.
  safelist: [
    {
      pattern:
        /^(from|via|to)-((amber|blue|cyan|emerald|fuchsia|green|indigo|lime|neutral|orange|pink|purple|red|rose|sky|slate|stone|teal|violet|yellow|zinc)-(300|400|500|600|700|800)|black|white)$/,
    },
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
        },
      },
    },
  },
  plugins: [],
};

export default config;
