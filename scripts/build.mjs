import { build } from 'vite'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * @type {import('vite').InlineConfig}
 */
const sharedConfig = {
  mode: process.env.NODE_ENV || 'production',
  build: {
    minify: process.env.NODE_ENV === 'production',
    watch: process.env.NODE_ENV === 'development' ? {} : null,
  },
  plugins: [{
    name: 'reload-app-on-electron-main-change',
    writeBundle() {
      if (process.env.NODE_ENV === 'development') {
        // Notify main process to reload
        process.stdout.write('\x1Bc') // Clear console
        console.log('Electron main process reloaded')
      }
    },
  }],
}

/**
 * @type {import('vite').InlineConfig}
 */
const mainConfig = {
  ...sharedConfig,
  resolve: {
    // We need to tell Vite to bundle Node.js modules for the main process
    browserField: false,
    conditions: ['node'],
    mainFields: ['main', 'module'],
  },
  build: {
    ...sharedConfig.build,
    ssr: true,
    lib: {
      entry: 'electron/main.ts',
      fileName: () => 'index.cjs',
      formats: ['cjs'],
    },
    rollupOptions: {
      external: ['electron'],
      output: {
        entryFileNames: '[name].cjs',
      },
    },
    outDir: 'dist-electron/main',
    emptyOutDir: true,
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
}

/**
 * @type {import('vite').InlineConfig}
 */
const preloadConfig = {
  ...sharedConfig,
  resolve: {
    browserField: false,
    conditions: ['node'],
    mainFields: ['main', 'module'],
  },
  build: {
    ...sharedConfig.build,
    ssr: true,
    lib: {
      entry: 'electron/preload/index.ts',
      fileName: () => 'index.cjs',
      formats: ['cjs'],
    },
    rollupOptions: {
      external: ['electron'],
      output: {
        entryFileNames: '[name].cjs',
      },
    },
    outDir: 'dist-electron/preload',
    emptyOutDir: true,
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
}

// Build main process
console.log('Building main process...')
await build(mainConfig)

// Build preload script
console.log('Building preload script...')
await build(preloadConfig)

console.log('Electron build completed!') 