import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Use the host's React for JSX, including the UMD build's React global.
    react({ jsxRuntime: 'classic' }),
    dts({
      tsconfigPath: './tsconfig.app.json',
      outDir: 'dist/types',
      copyDtsFiles: true,
    }),
    cssInjectedByJsPlugin(),
  ],
  css: {
    devSourcemap: true,
  },
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'react-nepali-datetime',
      formats: ['es', 'cjs', 'umd'],
      fileName: format => (format === 'cjs' ? 'index.cjs' : `index.${format}.js`),
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'nepali-datetime'],
      output: {
        interop: 'auto',
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'nepali-datetime': 'NepaliDateTime',
        },
      },
    },
    sourcemap: false,
    emptyOutDir: true,
  },
})
