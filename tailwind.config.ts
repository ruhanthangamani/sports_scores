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
        brand: {
          primary: "#A4123F", // Pantone 7426 C
          primaryHover: "#890F34",
          primaryLight: "#FDF2F5",
          secondary: "#414042", // BLACK 90%
          secondaryDark: "#2B2A2C",
          surface: "#F7F7F7",
        },
      },
      fontFamily: {
        sans: ["Open Sans", "Proxima Nova", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
