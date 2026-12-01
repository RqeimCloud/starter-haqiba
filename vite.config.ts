import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import adonisjs from '@adonisjs/vite/client'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    adonisjs({ entryPoints: ['inertia/app.ts'], reload: ['resources/views/**/*.edge'] }),
  ],

  lint: {
    plugins: ['typescript', 'unicorn', 'import', 'vue', 'promise'],
    categories: {
      correctness: 'error',
      suspicious: 'warn',
    },
    rules: {
      'no-unused-vars': 'error',
      'typescript/no-explicit-any': 'off',
      'import/no-unassigned-import': 'off',
      'unicorn/filename-case': ['error', { case: 'snakeCase', ignore: ['^[A-Z][A-Za-z]+\\.vue$'] }],
    },
    ignorePatterns: ['.adonisjs/**', 'build/**', 'public/assets/**', 'inertia/components/ui/**'],
  },

  fmt: {
    printWidth: 100,
    semi: false,
    singleQuote: true,
    trailingComma: 'es5',
    arrowParens: 'always',
    quoteProps: 'consistent',
    ignorePatterns: ['.adonisjs/**', 'build/**', 'public/assets/**', 'package-lock.json'],
  },

  resolve: {
    alias: {
      '~/': `${import.meta.dirname}/inertia/`,
      '@generated': `${import.meta.dirname}/.adonisjs/client/`,
      '@lang': `${import.meta.dirname}/resources/lang/`,
    },
  },

  server: {
    watch: {
      ignored: ['**/storage/**', '**/tmp/**'],
    },
  },
})
