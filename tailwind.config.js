/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}", "./src/**/*.html", "./src/**/*.ts"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fffef5",
          100: "#fffce6",
          200: "#fff9cc",
          300: "#fff6b3",
          400: "#fef080",
          500: "#f6c44a",
          600: "#e6b03d",
          700: "#d69c30",
          800: "#c68823",
          900: "#b67416",
        },
        gray: {
          50: "#fafafa",
          100: "#f5f5f5",
          150: "#f0f0f0",
          200: "#e8e8e8",
          250: "#e0e0e0",
          300: "#d3d3d3",
          350: "#cccccc",
          400: "#b3b3b3",
          450: "#a6a6a6",
          500: "#999999",
          550: "#8c8c8c",
          600: "#808080",
          700: "#595959",
          800: "#404040",
          900: "#262626",
          950: "#0a0a0a",
        },
      },
      backgroundColor: {
        page: "#f5f5f5",
        card: "#ffffff",
        sidebar: "#f9f9f9",
      },
      textColor: {
        primary: "#262626",
        secondary: "#808080",
      },
      borderColor: {
        light: "#e0e0e0",
        lighter: "#f0f0f0",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)",
        md: "0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
        lg: "0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
