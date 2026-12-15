import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Same variable, output folder and port used with Create React App, so the
  // existing deploy settings keep working
  envPrefix: ["VITE_", "REACT_APP_"],
  build: { outDir: "build" },
  server: { port: 3000 },
  preview: { port: 3000 },
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
  },
});
