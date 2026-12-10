module.exports = {
  // Tailwind only generates CSS for classes it finds in these files
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        chalk: { DEFAULT: "#17362F", light: "#21473E" }, // sidebar and primary buttons
        pencil: "#E3A92B",                               // current-page marker, focus ring
        paper: "#F5F6F3",                                // page background
        ink: { DEFAULT: "#1B2421", muted: "#5B6862" },   // text
        rule: "#DCE1DC",                                 // borders and table lines
        // Temporary bridge: your existing pages use blue-600/700, so make them chalk green
        blue: { 600: "#17362F", 700: "#21473E" },
      },
      fontFamily: {
        // The CSS variables are set by next/font in layout.tsx
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};