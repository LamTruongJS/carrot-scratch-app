import path from "path"
import fs from "fs"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { readFileSync } from "fs"

// Read package.json to get version
const packageJson = JSON.parse(readFileSync("package.json", "utf-8"))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-src-assets-to-dist',
      closeBundle() {
        try {
          const srcDir = path.resolve(__dirname, 'src/assets')
          const outDir = path.resolve(__dirname, 'dist/assets')
          if (!fs.existsSync(srcDir)) return
          fs.mkdirSync(outDir, { recursive: true })
          // Node >=16: recursively copy
          // If running on older Node, replace with a manual directory walk
          fs.cpSync(srcDir, outDir, { recursive: true, force: true })
          console.log(`[build] Copied src/assets -> dist/assets`)
        } catch (e) {
          console.warn('[build] Failed to copy src/assets to dist/assets:', e)
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Vite options tailored for Electron development
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      external: ["electron"]
    }
  },
  server: {
    host: "localhost",
    port: 3000,
  },
  clearScreen: false,
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version)
  }
})