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

  build: {
    rolldownOptions: {
      output: {
        // The libraries keep their own file, so a deploy that changes the app's code does not
        // download them again.
        codeSplitting: { groups: [{ name: 'packages', test: /node_modules/ }] },
      },
    },
  },

  lint: {
    plugins: ['typescript', 'unicorn', 'import', 'vue', 'promise'],
    categories: {
      correctness: 'error',
      suspicious: 'warn',
    },
    // Rules that read the types: a forgotten `await` is the mistake nothing else shows.
    options: { typeAware: true },
    rules: {
      'no-unused-vars': 'error',
      // Lucid's builders answer to `await` but change in place: a line that only narrows a query is
      // not a forgotten promise.
      'typescript/no-floating-promises': [
        'error',
        {
          allowForKnownSafePromises: [
            {
              from: 'package',
              package: '@adonisjs/lucid',
              name: ['DatabaseQueryBuilderContract', 'ModelQueryBuilderContract'],
            },
          ],
        },
      ],
      'typescript/no-misused-promises': 'error',
      // A new case of a union fails here instead of doing nothing.
      'typescript/switch-exhaustiveness-check': 'error',
      'typescript/return-await': ['error', 'in-try-catch'],
      // `tsrs` proves this from the types (`noImplicitReturns`).
      'typescript/consistent-return': 'off',
      'typescript/no-unsafe-type-assertion': 'off',
      'typescript/no-unsafe-enum-comparison': 'off',
      'typescript/no-unsafe-enum-assignment': 'off',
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
