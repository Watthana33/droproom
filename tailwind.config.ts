import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#070913",
          900: "#0d1124",
          800: "#141933",
          700: "#1c223e",
        },
        indigoGlow: "#6366f1",
        cyanGlow: "#06b6d4",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "var(--font-noto-sans-thai)", "sans-serif"],
      },
      animation: {
        "pulse-border": "pulseBorder 1.8s ease-in-out infinite",
        "fade-in": "fadeIn 0.25s ease-out forwards",
        "slide-up": "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
      keyframes: {
        pulseBorder: {
          "0%, 100%": {
            borderColor: "rgba(6, 182, 212, 0.45)",
            boxShadow: "0 0 24px rgba(6, 182, 212, 0.2)",
          },
          "50%": {
            borderColor: "rgba(6, 182, 212, 0.95)",
            boxShadow: "0 0 48px rgba(6, 182, 212, 0.5)",
          },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
