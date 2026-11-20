/**
 * PURPOSE
 *
 *   The checks that protect the app need to load the app's own code to test it. Node cannot
 *   find that code on its own, because the code is written for a bundler. This file teaches node
 *   the two shortcuts the bundler understands, so the checks can run with no test framework.
 *
 * SUMMARY
 *
 *   - Resolves the `@/` path alias to the source folder.
 *   - Retries an import written without a file extension as a `.ts` file.
 *   - Retries `next/server` and Next's other entry files as `.js`, so the proxy can be tested.
 *   - Loaded by the `--import` flag on the `test` script in package.json:
 *     "test": "node --test --import ./scripts/bundler-resolve.mjs \"scripts/*.test.mjs\""
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   SRC, EXT
 *     The values to CONFIGURE. Keep the file only if the project is TypeScript with a path alias
 *     or extensionless imports. The original served a `src/` of `.ts` files only, so it resolves
 *     neither `.tsx` nor `index.ts`.
 *   next/
 *     The `next` package has no exports map, so node needs the file's `.js`, which the bundler
 *     adds by itself. Only `next/` is retried, to keep a typo elsewhere a loud failure.
 *   types
 *     Node 24 strips TypeScript types by itself; resolving is the one thing it cannot do here.
 *
 * → ../docs/decisions/code.md#every-non-trivial-step-leaves-a-check
 */
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

/* CONFIGURE: where `@/` points, and the one extension a bare specifier is retried with. */
const SRC = pathToFileURL(path.join(path.resolve(import.meta.dirname, '..'), 'src') + path.sep).href
const EXT = '.ts'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(`${specifier.slice(2)}${EXT}`, SRC).href, context)
    }
    try {
      return nextResolve(specifier, context)
    } catch (error) {
      if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error
      if (specifier.startsWith('next/')) return nextResolve(`${specifier}.js`, context)
      if (!specifier.startsWith('.')) throw error
      return nextResolve(`${specifier}${EXT}`, context)
    }
  },
})
