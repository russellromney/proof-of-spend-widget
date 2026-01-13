import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        iframe: resolve(__dirname, "src/standalone/iframe.tsx"),
      },
      name: "ProofOfSpendWidget",
      formats: ["es", "umd"],
      fileName: (format, entryName) => `${entryName}.${format === "es" ? "esm" : "umd"}.js`,
    },
    rollupOptions: {
      external: ["react", "react-dom"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
        assetFileNames: "assets/[name][extname]",
      },
    },
    cssCodeSplit: false,
    minify: "terser",
    sourcemap: true,
  },
  optimizeDeps: {
    include: ["react", "react-dom"],
  },
});
