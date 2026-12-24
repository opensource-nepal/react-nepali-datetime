import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'

export default defineConfig(({ mode }) => {
  // Script tags provide a React global, but no separate react/jsx-runtime.
  const umd = mode === 'umd'
  return {
    plugins: [
      react({ jsxRuntime: umd ? 'classic' : 'automatic' }),
      !umd &&
        dts({
          tsconfigPath: './tsconfig.app.json',
          outDir: 'dist/types',
          copyDtsFiles: true,
        }),
      // Keep the client directive ahead of the injected styles.
      cssInjectedByJsPlugin({ topExecutionPriority: false }),
    ],
    css: {
      devSourcemap: true,
    },
    build: {
      lib: {
        entry: 'src/index.ts',
        name: 'react-nepali-datetime',
        formats: umd ? ['umd'] : ['es', 'cjs'],
        fileName: format => (format === 'cjs' ? 'index.cjs' : `index.${format}.js`),
      },
      rollupOptions: {
        external: ['react', 'react/jsx-runtime', 'react-dom', 'nepali-datetime'],
        output: {
          banner: umd ? '' : '"use client";',
          interop: 'auto',
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'nepali-datetime': 'NepaliDateTime',
          },
        },
      },
      emptyOutDir: !umd,
    },
  }
})
