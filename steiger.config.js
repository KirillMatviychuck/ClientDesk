import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // `app/providers` is the conventional home for app-wide React providers.
    files: ['./src/app/providers/**'],
    rules: {
      'fsd/segments-by-purpose': 'off',
    },
  },
  {
    // Single consumer for now. `entities/client` gains more with the client
    // details page, client forms, deals and invoices; `widgets/clients-table`
    // is a self-contained page block by design (CLAUDE.md: pages compose only);
    // `features/clients-filter` is one user action, as the Day 7 plan requires.
    files: [
      './src/entities/client/**',
      './src/features/clients-filter/**',
      './src/widgets/clients-table/**',
    ],
    rules: {
      'fsd/insignificant-slice': 'off',
    },
  },
])
