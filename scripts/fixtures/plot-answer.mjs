/**
 * PURPOSE
 *
 *   Made-up answers for the lookup page's browser checks, so the result pane can be laid out and
 *   photographed without asking the live forest maps or Copernicus. Every figure here is invented
 *   for the layout and is never shown as a finding anywhere but a check's screenshots.
 *
 * SUMMARY
 *
 *   - FIXTURE: a plot's answer, a square of about 1.2 km a side in Rondônia, Brazil.
 *   - SPOT_FIXTURE: a lone coordinate's answer.
 *   - PICTURES_FIXTURE: two satellite pictures, drawn here as plain pictures, not real scenes.
 *   - fakeAnswers(page): answers the page's own requests to /api/lookup and /api/pictures with
 *     these, inside the sealed headless browser, so the app's code from send() on runs unchanged.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The shapes are lib/lookup.ts's PlotAnswer and SatellitePictures.tsx's Pictures. A circle (a
 *   body with "radiusMetres") or a file gets the plot's answer; a coordinate with no radius gets
 *   the spot's, as the server does. Fetch.requestPaused is the DevTools Protocol's interception.
 *
 * → ../plot-pane-browser.mjs, ../pane-shots-browser.mjs, ../../src/lib/lookup.ts
 */

/** A square of about 1.2 km a side in Rondônia, Brazil. */
export const SQUARE = [[[-63.01, -9.91], [-63.0, -9.91], [-63.0, -9.9], [-63.01, -9.9], [-63.01, -9.91]]]

export const FIXTURE = {
  at: '2026-11-16T12:00:00.000Z',
  plot: { name: null, hectares: 121.6, polygons: [SQUARE] },
  gfc2020: {
    label: 'Evidence for this plot',
    value: { forest: 0.62, notForest: 0.38, notCovered: 0 },
    unreachable: false,
    source: { name: 'JRC Global Forest Cover 2020 (GFC2020)', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' },
  },
  hansen: {
    label: 'Evidence for this plot',
    value: { years: [2021, 2022, 2023, 2024, 2025].map((year, i) => ({ year, hectares: [0, 4.1, 11.3, 2.7, 0.9][i] })), notCovered: 0 },
    unreachable: false,
    source: {
      name: 'Hansen/UMD/Google/USGS/NASA Global Forest Change, tree cover loss year',
      version: 'GFC-2025-v1.13',
      date: '2001–2025',
      link: 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html',
    },
  },
}

/** A lone coordinate's answer, made up too: only that it takes the pane from the plot matters. */
export const SPOT_FIXTURE = { at: FIXTURE.at, point: { latitude: -9.905, longitude: -63.005 }, value: 'forest', source: FIXTURE.gfc2020.source }

/** A 512-pixel square picture with stripes, so a squeezed or stretched one shows at a glance. */
const picture = (green) =>
  'data:image/svg+xml;base64,' +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="${green}"/>` +
      Array.from({ length: 8 }, (_, i) => `<rect x="${i * 64}" width="32" height="512" fill="#6b5a3a" opacity=".35"/>`).join('') +
      '<circle cx="256" cy="256" r="120" fill="none" stroke="#fff" stroke-width="6"/></svg>',
  ).toString('base64')

export const PICTURES_FIXTURE = {
  before: { image: picture('#3f7a3a'), date: '2020-12-14', cloudCover: 3 },
  recent: { image: picture('#8a9a4a'), date: '2026-10-30', cloudCover: 7 },
  source: {
    name: 'Copernicus Sentinel-2',
    link: 'https://dataspace.copernicus.eu/',
    licence: 'Contains modified Copernicus Sentinel data, under the Copernicus Data Space Ecosystem terms',
    terms: 'https://dataspace.copernicus.eu/terms-and-conditions',
  },
}

/** Answer the page's lookups and picture requests with the fixtures above. */
export async function fakeAnswers(page) {
  await page.cdp('Fetch.enable', {
    patterns: [
      { urlPattern: '*/api/lookup*', requestStage: 'Request' },
      { urlPattern: '*/api/pictures*', requestStage: 'Request' },
    ],
  })
  page.on((message) => {
    if (message.method !== 'Fetch.requestPaused') return
    const { url, postData = '' } = message.params.request
    const answer = url.includes('/api/pictures') ? PICTURES_FIXTURE
      : postData.includes('"radiusMetres"') || postData.includes('"geojson"') ? FIXTURE : SPOT_FIXTURE
    page.cdp('Fetch.fulfillRequest', {
      requestId: message.params.requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'content-type', value: 'application/json' }],
      body: Buffer.from(JSON.stringify(answer)).toString('base64'),
    })
  })
}
