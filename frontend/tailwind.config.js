/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14181F",
        muted: "#6B7280",
        line: "#E7E9EE",
        surface: "#F7F8FA",
        brand: {
          blue: "#3B82F6",
          teal: "#14B8A6",
          coral: "#F97362",
        },
        status: {
          approved: "#16A34A",
          approvedBg: "#EAF7EE",
          pending: "#D97706",
          pendingBg: "#FEF3E2",
          rejected: "#DC2626",
          rejectedBg: "#FDEAEA",
          neutralBg: "#F1F2F5",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,24,31,0.04), 0 1px 1px rgba(20,24,31,0.03)",
      },
    },
  },
  plugins: [],
};
