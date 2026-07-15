import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#006030",
          container: "#1b7a43",
          fixed: "#9bf6b2",
        },
        "on-primary": "#ffffff",
        "on-primary-container": "#abffbf",
        "on-primary-fixed": "#00210d",
        secondary: {
          DEFAULT: "#855300",
          container: "#fea619",
        },
        tertiary: {
          DEFAULT: "#a9000f",
          container: "#d11c20",
        },
        error: {
          DEFAULT: "#ba1a1a",
          container: "#ffdad6",
        },
        surface: {
          DEFAULT: "#f9f9ff",
          dim: "#cfdaf2",
          container: "#e7eeff",
          "container-low": "#f0f3ff",
          "container-lowest": "#ffffff",
          "container-high": "#dee8ff",
          "container-highest": "#d8e3fb",
        },
        "on-surface": {
          DEFAULT: "#111c2d",
          variant: "#3f4940",
        },
        outline: {
          DEFAULT: "#6f7a6f",
          variant: "#becabd",
        },
        "inverse-surface": "#263143",
        "inverse-primary": "#80d998",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        soft: "0 1px 3px rgba(17, 28, 45, 0.08), 0 4px 12px rgba(17, 28, 45, 0.04)",
      },
      spacing: {
        "sidebar-width": "280px",
        gutter: "24px",
        "margin-desktop": "32px",
        "stack-sm": "8px",
        "stack-md": "16px",
        "stack-lg": "24px",
      },
      fontSize: {
        "label-md": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.05em", fontWeight: "600" },
        ],
        "label-sm": ["11px", { lineHeight: "14px", fontWeight: "500" }],
        "headline-md": ["20px", { lineHeight: "28px", fontWeight: "600" }],
        "headline-lg": [
          "28px",
          { lineHeight: "36px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "body-md": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-lg": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "display-lg": [
          "36px",
          { lineHeight: "44px", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
      },
    },
  },
  plugins: [],
};

export default config;
