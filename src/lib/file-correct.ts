/**
 * PURPOSE
 *
 *   Some faults in a plot file have exactly one fix, such as an outline that forgot to repeat its
 *   first corner. For those, a person can download a corrected copy of their own file, after
 *   seeing each change and ticking the ones they want. Nothing is changed that would need a guess,
 *   and nothing is changed without a tick.
 *
 * SUMMARY
 *
 *   - Lists every change that has one right answer, plot by plot, each said in a sentence.
 *   - Applies only the changes ticked, to a copy, and leaves everything else as it was.
 *   - Runs in the browser on the person's own file. Nothing is sent anywhere.
 *   - A fault with no listed change, such as a point plot over 4 ha, is left to the person.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   corrections
 *     Walks the parsed file and returns each change with an id and a sentence. Reads the file
 *     through featuresOf, as the check does; its tests sit beside file-check.ts's, which decides
 *     whether a corrected file still breaks a rule.
 *   applyCorrections
 *     Works on a structuredClone, finds the same changes on it, and runs the ticked ones in
 *     reverse order, so removing a corner never shifts one still to be removed.
 *   What counts as having one right answer
 *     Closing an open outline, dropping a corner that merges with the one before at six decimals,
 *     Area written as plain-number text, a property or geometry type differing only in capitals,
 *     a lower-case ISO country code, and a one-part Multi geometry written as its single part.
 *
 * → ../../scripts/file-correct.test.mjs
 * → file-check.ts, eu-file-rules.ts
 * → ../../docs/plans/4-finish/finish-tasks.md#12-the-corrected-file
 */
import { DECIMAL, featuresOf } from './geometry'
import { GEOMETRY_TYPES, isIso2, millionths } from './file-check'
import { EU_PROPERTIES, type EuRuleCode } from './eu-file-rules'

export type Correction = { id: string; plot: number; code: EuRuleCode; change: string }
type Found = Correction & { apply: () => void }

const LINE_TYPES = ['LineString', 'MultiLineString']
const isPair = (p: unknown): p is number[] =>
  Array.isArray(p) && p.length >= 2 && p.every((n) => typeof n === 'number' && Number.isFinite(n))
const same = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1]
const truncSame = (a: number[], b: number[]) => millionths(a[0]) === millionths(b[0]) && millionths(a[1]) === millionths(b[1])

function ring(found: Found[], plot: number, value: unknown, where: string) {
  if (!Array.isArray(value) || value.length < 3 || !value.every(isPair)) return
  const corners = value as number[][]
  const dropped = new Set<number[]>()
  for (let k = 1; k < corners.length; k++) {
    if (!truncSame(corners[k - 1], corners[k])) continue
    /* The closing corner is kept, so a ring that closed still closes. */
    const drop = k === corners.length - 1 ? k - 1 : k
    const target = corners[drop]
    if (dropped.has(target)) continue
    dropped.add(target)
    found.push({
      id: `${plot}:${where}:drop:${k}`,
      plot,
      code: 'duplicate-after-truncation',
      change: `${where}: remove corner ${drop + 1}, which becomes the same point as its neighbour once cut to six decimals.`,
      apply: () => corners.splice(corners.indexOf(target), 1),
    })
  }
  if (!same(corners[0], corners.at(-1)!)) {
    /* A last corner that is the first at six decimals is rewritten, not followed by a copy, which
     * would leave two corners that become the same point (review RV4-8). */
    const nearly = truncSame(corners[0], corners.at(-1)!)
    found.push({
      id: `${plot}:${where}:close`,
      plot,
      code: 'polygon-not-closed',
      change: nearly
        ? `${where}: write the last corner exactly as the first, so the outline closes.`
        : `${where}: repeat the first corner at the end, so the outline closes.`,
      apply: () => void corners.splice(nearly ? corners.length - 1 : corners.length, nearly ? 1 : 0, [...corners[0]]),
    })
  }
}

function geometry(found: Found[], plot: number, value: unknown, where: string) {
  if (!value || typeof value !== 'object') return
  const g = value as Record<string, unknown>
  const at = (label: string) => (where ? `${where}, ${label}` : label)
  const named = typeof g.type === 'string' ? GEOMETRY_TYPES.find((t) => t.toLowerCase() === (g.type as string).toLowerCase()) : undefined
  const original = g.type
  if (named && named !== original) {
    found.push({
      id: `${plot}:${where}:type`,
      plot,
      code: 'unknown-geometry-type',
      change: `${at('geometry')}: write the type "${g.type}" as "${named}".`,
      apply: () => void (g.type === original && (g.type = named)),
    })
  }
  const type = named ?? g.type
  if (typeof type !== 'string' || LINE_TYPES.includes(type)) return

  const parts = type === 'GeometryCollection' ? g.geometries : g.coordinates
  if (!Array.isArray(parts)) return
  if ((type === 'GeometryCollection' || type.startsWith('Multi')) && parts.length === 1) {
    const single = type === 'GeometryCollection' ? null : type.slice('Multi'.length)
    found.push({
      id: `${plot}:${where}:single`,
      plot,
      code: 'too-few-members',
      change: single
        ? `${at('geometry')}: write this one-part ${type} as a ${single}.`
        : `${at('geometry')}: write this one-member GeometryCollection as its one geometry.`,
      apply: () => {
        if (single) {
          g.type = single
          g.coordinates = parts[0]
        } else {
          delete g.geometries
          Object.assign(g, parts[0])
        }
      },
    })
  }
  if (type === 'GeometryCollection') parts.forEach((p, i) => geometry(found, plot, p, at(`part ${i + 1}`)))
  if (type === 'Polygon') parts.forEach((r, i) => ring(found, plot, r, parts.length > 1 ? at(`outline, ring ${i + 1}`) : at('outline')))
  if (type === 'MultiPolygon') {
    parts.forEach((p, j) => Array.isArray(p) && p.forEach((r, i) => ring(found, plot, r, at(`outline ${j + 1}${p.length > 1 ? `, ring ${i + 1}` : ''}`))))
  }
}

const EU_NAME = new Map(EU_PROPERTIES.map((name) => [name.toLowerCase(), name]))

function properties(found: Found[], plot: number, value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  const props = value as Record<string, unknown>
  for (const key of Object.keys(props)) {
    const eu = EU_NAME.get(key.toLowerCase())
    /* A clash is the person's call: with the right name, or with another spelling of it, where
     * renaming both would keep one value and drop the other unsaid (review CR4-6). */
    if (!eu || eu === key || Object.keys(props).some((k) => k !== key && k.toLowerCase() === key.toLowerCase())) continue
    found.push({
      id: `${plot}:prop:${key}`,
      plot,
      code: 'property-name-case',
      change: `Rename the property "${key}" to "${eu}".`,
      apply: () => {
        props[eu] = props[key]
        delete props[key]
      },
    })
  }
  /* Under its own key, so it still applies when the key is also renamed: changes run in reverse. */
  const areaKey = Object.keys(props).find((k) => k.toLowerCase() === 'area')
  const area = areaKey && props[areaKey]
  if (areaKey && typeof area === 'string' && DECIMAL.test(area)) {
    found.push({
      id: `${plot}:area`,
      plot,
      code: 'area-not-number',
      change: `Write Area "${area}" as the number ${Number(area)}.`,
      apply: () => void (props[areaKey] = Number(area)),
    })
  }
  const country = props.ProducerCountry
  if (typeof country === 'string' && !isIso2(country) && isIso2(country.trim().toUpperCase())) {
    const code = country.trim().toUpperCase()
    found.push({
      id: `${plot}:country`,
      plot,
      code: 'producer-country-not-iso2',
      change: `Write ProducerCountry "${country}" as "${code}".`,
      apply: () => void (props.ProducerCountry = code),
    })
  }
}

function find(file: unknown): Found[] {
  const items = featuresOf(file, [...GEOMETRY_TYPES, ...LINE_TYPES]) ?? []
  const found: Found[] = []
  items.forEach((item, plot) => {
    const feature = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    geometry(found, plot, feature.geometry, '')
    properties(found, plot, feature.properties)
  })
  return found
}

/* Every change with one right answer, for the person to tick. */
export function corrections(file: unknown): Correction[] {
  return find(file).map(({ id, plot, code, change }) => ({ id, plot, code, change }))
}

/* A corrected copy with only the ticked changes made. The person's own file is not touched. */
export function applyCorrections(file: unknown, ticked: ReadonlySet<string>): unknown {
  const copy = structuredClone(file)
  const found = find(copy).filter((c) => ticked.has(c.id))
  for (const c of found.reverse()) c.apply()
  return copy
}
