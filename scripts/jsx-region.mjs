/**
 * PURPOSE
 *
 *   Two checks read the app's source to find one element and everything inside it: the
 *   result-colour check and the shared-pieces check. This is the one way they both find it.
 *
 * SUMMARY
 *
 *   - region(source, marker): the source of every element whose opening tag holds `marker`, from
 *     that tag to its closing one.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   region
 *     Finds an element's closing tag by counting same-named tags, skipping self-closed ones. It
 *     reads source text, not a parsed tree, which is enough for this app's JSX. Not a test file,
 *     so `npm test`'s glob does not run it on its own.
 *
 * → ./result-colour.test.mjs, ./shared-pieces.test.mjs
 */
/** The source of the element carrying `marker`, from its opening tag to its closing one. */
export function region(source, marker) {
  const out = []
  let at = source.indexOf(marker)
  while (at !== -1) {
    const open = source.lastIndexOf('<', at)
    const tag = /^<([A-Za-z][\w.]*)/.exec(source.slice(open))[1]
    const tags = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'g')
    tags.lastIndex = open
    let depth = 0
    let end = source.length
    for (let m = tags.exec(source); m; m = tags.exec(source)) {
      if (m[2]) {
        if (depth === 0) {
          end = tags.lastIndex
          break
        }
        continue
      }
      depth += m[1] ? -1 : 1
      if (depth === 0) {
        end = tags.lastIndex
        break
      }
    }
    out.push(source.slice(open, end))
    at = source.indexOf(marker, end)
  }
  return out
}
