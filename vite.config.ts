import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  // Relative asset URLs work on GitHub Pages (/multiplication-table/) and at any other path.
  base: "./",
});
