import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        heritage: {
          deep: "#0b3a37",
          clay: "#b46f4a",
          parchment: "#f6f1e8"
        }
      }
    }
  },
  plugins: []
} satisfies Config;
