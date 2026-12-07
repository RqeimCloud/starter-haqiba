import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import adonisjs from '@adonisjs/vite/client'
import { relative } from 'node:path'

export default defineConfig(({ command }) => ({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          // Development only: each element of the app's own pages and components carries
          // data-insp-path="file:line:column", so Rqeim Agent's live preview can tell the agent
          // where the element the owner pointed at is written. The vendored UI kit is skipped,
          // so the mark points at the page that uses it. Production builds carry nothing.
          nodeTransforms:
            command === 'serve'
              ? [
                  (node, context) => {
                    const file = relative(import.meta.dirname, context.filename)
                    if (node.type !== 1 || node.tagType !== 0 || file.includes('components/ui/'))
                      return
                    const { line, column } = node.loc.start
                    node.props.push({
                      type: 6,
                      name: 'data-insp-path',
                      nameLoc: node.loc,
                      value: { type: 2, content: `${file}:${line}:${column}`, loc: node.loc },
                      loc: node.loc,
                    })
                  },
                ]
              : [],
        },
      },
    }),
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
}))
