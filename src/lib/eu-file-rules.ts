/**
 * PURPOSE
 *
 *   A person sending plot files to the EU's information system needs to know which of the EU's
 *   own rules a file breaks, in words they can act on, and where the EU says so. This file is the
 *   one list of those rules: each has a short code, the EU page and section it comes from, and the
 *   fixed sentence Deforest Lens shows for it. Nothing else in Deforest Lens states an EU file rule.
 *
 * SUMMARY
 *
 *   - The rules come from three EU pages, read in full on 16 November 2026: the live GeoJSON File
 *     Description (updated 17 August 2026), the Validation Rules page and the FAQ.
 *   - Each sentence says what the EU's page states and what to change. None says a file is
 *     valid, accepted or compliant, and none uses "invalid", "pass" or "fail".
 *   - Rules other tools check that the EU's pages do not state are listed at the end as not
 *     adopted, each with its reason.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   EU_PAGES
 *     The three sources. A rule names its page by key and its section in the page's own words, so
 *     a reader can find the sentence the rule rests on.
 *   EU_FILE_RULES
 *     Keyed by code. The plan's file check (task 11) returns these codes by plot; the corrector
 *     (task 12) and the AI wording (task 16) key off the same codes. Order follows a file's
 *     reading order: the file, then each plot's shape, then its corners, then its properties.
 *   Truncation, not rounding
 *     The live page says both: "truncate ... to 6 decimal places" under Important notes, and "6
 *     decimals rounding" in error 7, whose own example truncates. The Validation Rules page says
 *     truncate. Truncation is used.
 *   The v1.5 PDF of 5 May 2025 was not compared: no copy is on an EU site, and the owner allowed
 *   downloads from EU sites only (finish-questions.md, Q1). The live page wins anyway (risk r08).
 *
 * → ../../scripts/eu-file-rules.test.mjs
 * → ../../scripts/fixtures/eu/README.md
 * → ../../docs/plans/4-finish/finish-tasks.md#1-the-eus-rules-written-down
 */

export const EU_PAGES = {
  geojson: {
    title: 'EUDR GeoJSON File Description',
    updated: '17 August 2026',
    url: 'https://eudr.webcloud.ec.europa.eu/tracesnt/help/eudr-documentation/operator/geojson-description.html',
  },
  validation: {
    title: 'EUDR API and UI Validation Rules',
    updated: null,
    url: 'https://eudr.webcloud.ec.europa.eu/tracesnt/help/eudr-documentation/operator/validation-rules.html',
  },
  faq: {
    title: 'EUDR Information System FAQ',
    updated: null,
    url: 'https://eudr.webcloud.ec.europa.eu/tracesnt/help/eudr-documentation/operator/faq.html',
  },
} as const

export type EuPage = keyof typeof EU_PAGES
export type EuSource = { page: EuPage; section: string }
export type EuRule = { sentence: string; sources: EuSource[] }

/* The EU's limit, quoted in Deforest Lens's own size refusal so Deforest Lens's 4 MB cap is never mistaken for it. Its
 * source: the GeoJSON page's Common GeoJSON file errors, 16, and the Validation Rules page's
 * Geolocation data size. */
export const EU_MAX_FILE_MB = 25
/* Coordinates beyond this many decimals are cut off by the EU's system before it stores them. */
export const EU_DECIMALS = 6
/* A point plot's area, in hectares: the EU's default, its upper limit except for cattle, and its floor. */
export const EU_POINT_DEFAULT_HECTARES = 4
export const EU_POINT_MIN_HECTARES = 0.0001

/* The optional properties the EU's system reads. Any other property is ignored, not refused. */
export const EU_PROPERTIES = ['ProducerName', 'ProducerCountry', 'ProductionPlace', 'Area'] as const

const geojson = (section: string): EuSource => ({ page: 'geojson', section })
const validation = (section: string): EuSource => ({ page: 'validation', section })

export const EU_FILE_RULES = {
  /* The file as a whole. The EU's size limit is no rule here: Deforest Lens refuses a file over about 4 MB
   * before it is read, so a file the EU would refuse for size never reaches the check (plan 4,
   * P4R-11). wording.ts's FILE_TOO_LARGE quotes EU_MAX_FILE_MB instead. */
  'not-json': {
    sentence: 'The file could not be read as JSON. Something in its writing is broken, such as a missing bracket or brace.',
    sources: [geojson('Common GeoJSON file errors, 8 and 10')],
  },
  'not-geojson': {
    sentence: 'The file is JSON but not GeoJSON. The EU\'s page expects a FeatureCollection, a Feature or a geometry at the top of the file.',
    sources: [geojson('Definitions'), geojson('Common GeoJSON file errors, 10')],
  },
  'no-features': {
    sentence: 'The file holds no plots. The EU\'s page describes a FeatureCollection as a list of features, and this list is empty.',
    sources: [geojson('Definitions, FeatureCollection')],
  },

  /* Each plot's shape */
  'missing-geometry': {
    sentence: 'This plot has no geometry. The EU\'s page says each feature holds a geometry object.',
    sources: [geojson('Definitions, Feature')],
  },
  'line-geometry': {
    sentence: 'This plot is drawn as a line. The EU\'s page says lines (LineString, MultiLineString) are not a production place and will not be processed. Draw it as a point or an outline.',
    sources: [geojson('Definitions'), geojson('Common GeoJSON file errors, 5')],
  },
  'unknown-geometry-type': {
    sentence: 'This plot\'s geometry type is not a type the EU\'s page names. Types are case-sensitive: Point, MultiPoint, Polygon, MultiPolygon or GeometryCollection.',
    sources: [geojson('Definitions')],
  },
  'missing-coordinates': {
    sentence: 'This plot\'s geometry has no list of coordinates. The EU\'s page says every geometry except a GeometryCollection must have such a list.',
    sources: [geojson('Definitions')],
  },
  'too-few-members': {
    sentence: 'The EU\'s page describes a MultiPoint, MultiPolygon or GeometryCollection as holding more than a single part, and this holds a single part or none. A single part can be written as a Point or a Polygon.',
    sources: [geojson('Definitions')],
  },
  'polygon-has-hole': {
    sentence: 'This outline has a hole in it. The EU\'s page says outlines with holes will not be processed. Split it into separate outlines that together go around the hole.',
    sources: [geojson('Definitions, Important note'), geojson('Common GeoJSON file errors, 3 and 15')],
  },
  'polygon-too-few-corners': {
    sentence: 'This outline has too few corners. The EU\'s page says an outline needs at least 4 pairs of coordinates, the closing pair the same as the starting pair.',
    sources: [geojson('Definitions, Polygon')],
  },
  'polygon-not-closed': {
    sentence: 'This outline does not close: its closing corner is not the same as its starting corner. Repeat the starting corner at the end.',
    sources: [geojson('Definitions'), geojson('Common GeoJSON file errors, 4')],
  },
  'polygon-crosses-itself': {
    sentence: 'This outline crosses itself, like a bow tie. The EU\'s page says such shapes will not be processed. Redraw it so its edges do not cross.',
    sources: [geojson('Definitions, Important note'), geojson('Common GeoJSON file errors, 1')],
  },
  'polygon-overlapping-sides': {
    sentence: 'Sides of this outline run over each other, where part of it folds back on itself. The EU\'s page lists this among the errors it turns away. Redraw that stretch.',
    sources: [geojson('Common GeoJSON file errors, 2')],
  },
  'polygon-straight-line': {
    sentence: 'Every corner of this outline lies on a single straight line, so it encloses no ground. Give it corners that go around the plot.',
    sources: [geojson('Common GeoJSON file errors, 6')],
  },

  /* Each corner */
  'position-not-numbers': {
    sentence: 'A corner of this plot is not a pair of numbers. The EU\'s page says each position is a list of numbers holding at least a longitude and a latitude, longitude before latitude.',
    sources: [geojson('Definitions')],
  },
  'coordinate-out-of-range': {
    sentence: 'A corner of this plot lies outside the map: latitude must be from -90 to 90 and longitude from -180 to 180. GeoJSON lists longitude before latitude, so they may be swapped.',
    sources: [geojson('Common GeoJSON file errors, 11'), validation('Geolocation invalid coordinates')],
  },
  'duplicate-after-truncation': {
    sentence: `A pair of corners of this plot becomes the same point when the EU's system cuts them to ${EU_DECIMALS} decimals. Remove the duplicate, or move them further apart.`,
    sources: [geojson('Important notes for users of the EUDR IS'), geojson('Common GeoJSON file errors, 7')],
  },

  /* Each plot's properties */
  'property-name-case': {
    sentence: 'A property name differs from the EU\'s only in its capital letters, so the EU\'s system will not read it. The names are ProducerName, ProducerCountry, ProductionPlace and Area.',
    sources: [geojson('Definitions'), geojson('Common GeoJSON file errors, 9')],
  },
  'property-named-geometry': {
    sentence: 'This plot has a property called "geometry". The EU\'s page lists that as a property name its system turns away. Rename or remove it.',
    sources: [geojson('Common GeoJSON file errors, 9')],
  },
  'area-not-number': {
    sentence: 'This plot\'s Area is written as text, in quotes. The EU\'s system reads that as no area at all. Write it as a plain number of hectares, such as 3.',
    sources: [geojson('Common GeoJSON file errors, 14')],
  },
  'point-area-over-4ha': {
    sentence: `This point plot's Area is over ${EU_POINT_DEFAULT_HECTARES} hectares. The EU's system raises an error for that unless the commodity is cattle. Draw the plot as an outline instead.`,
    sources: [validation('Geolocation area for point'), { page: 'faq', section: 'What is geolocation in EUDR context?' }],
  },
  'point-area-too-small': {
    sentence: `This point plot's Area is below ${EU_POINT_MIN_HECTARES} hectares, the smallest the EU's system takes.`,
    sources: [validation('Geolocation area for point')],
  },
  'producer-country-not-iso2': {
    sentence: 'This plot\'s ProducerCountry is not a short ISO country code in capital letters, such as BR or CI.',
    sources: [geojson('Definitions'), geojson('Common GeoJSON file errors, 12'), validation('Production country')],
  },
} as const satisfies Record<string, EuRule>

export type EuRuleCode = keyof typeof EU_FILE_RULES

/* Not a fault: the EU needs ProducerCountry on every plot only when a file is imported at
 * commodity level (Type II), and a file does not say how it will be imported. The EU's own
 * point-and-outline example has none. So plots without one are counted and said, never listed as
 * breaking a rule (finish-questions.md, Q5). */
export const TYPE_II_COUNTRY = {
  sentence: (plots: number) =>
    `${plots === 1 ? 'One plot in this file has' : `${plots.toLocaleString('en')} plots in this file have`} no ProducerCountry. The EU's page requires it on every plot of a file imported at commodity level (Type II). A file imported for one producer (Type I) may leave it out.`,
  sources: [geojson('File Variants Description, Type II'), validation('Production country')],
} as const

/* NOT ADOPTED. Rules other tools check that the EU's pages do not state, or that a file cannot show.
 * Compared on 16 November 2026 with Polygon One's list in docs/1_Idea and Research/deforest-lens-competing-tools.md.
 *
 *   Too few decimals (Polygon One; the EU's FAQ says "a minimum of 6 decimal digits")
 *     JSON drops trailing zeros, so 4.5 and 4.500000 are the same number in a file, and the EU's own
 *     example files use fewer than six. The GeoJSON page itself says only that extra decimals are cut.
 *   More than six decimals
 *     The page calls it wasteful, not an error. Its one harm, two corners merging, is
 *     duplicate-after-truncation above.
 *   Area in acres (Polygon One)
 *     A number does not carry its unit. The EU's page says Area is in hectares, and nothing more.
 *   A misspelt property name, such as ProductionPlce (Polygon One)
 *     The page says unknown properties are ignored, not refused. Only a difference in capitals is
 *     listed as an error (error 9), which property-name-case covers.
 *   Swapped latitude and longitude (Polygon One)
 *     Only a swap that puts a corner off the map can be known, and coordinate-out-of-range says so.
 *     Any other swap would be a guess.
 *   A point inside another plot (Polygon One)
 *     The EU's pages do not mention it.
 *   Declared area against the outline's own area (EUDR Tools)
 *     The page says Area is for points; it states no rule for an outline's Area.
 *   A password-protected file (the page's error 13)
 *     Such a file cannot be read as JSON, so not-json covers it.
 *   At most 1,000 producers per commodity and 10,000 per statement (Validation Rules)
 *     A count per commodity and per statement, which one file does not show.
 */
