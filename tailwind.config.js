const { colors } = require("./theme/constants");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: colors.primary,
        "primary-dark": colors.primaryDark,
        "deep-blue": colors.deepBlue,
        "surface-blue": colors.surfaceBlue,
        "background-light": colors.backgroundLight,
        "background-dark": colors.backgroundDark,
        "surface-dark": colors.surfaceDark,
        "surface-light": colors.surfaceLight,
      },
      fontFamily: {
        display: ({ theme }) => ({
          300: "Lexend-Light",
          400: "Lexend-Regular",
          500: "Lexend-Medium",
          600: "Lexend-SemiBold",
          700: "Lexend-Bold",
          normal: "Lexend-Regular",
          bold: "Lexend-Bold",
        }),
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        glass: "2.5rem",
        full: "9999px",
      },
    },
  },
  plugins: [],
};
