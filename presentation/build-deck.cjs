/*
 * PURPOSE
 * Builds the capstone presentation as a PowerPoint file, in Deforest Lens's approved brand.
 *
 * SUMMARY
 * Running `npm run build` in this folder writes deforest-lens.pptx: eleven slides made from
 * docs/presentation.md, the approved outline. Every figure on a slide is in that outline first,
 * with its source. Dark slides open, mark the goal and the demo, and close; light slides carry the
 * content. The colours, logos and icons come from the owner-approved brand kit (Pine & rose on
 * light, Night moss on dark), and the font is Public Sans, which must be installed on the computer
 * that shows the deck.
 *
 * THE DETAIL, FOR DEVELOPERS
 * pptxgenjs, LAYOUT_WIDE (13.33 x 7.5 in). Two layouts (LIGHT, DARK) carry the background, footer,
 * slide number and the kicker and title placeholders, so titles sit in one place on every slide.
 * Colours are the kit's tokens.json values, held once in L and D below. Icons are the kit's Lucide
 * SVGs, recoloured by replacing currentColor and embedded as SVG. The parcel motif is the polygon
 * cut out of the logo mark, drawn as custom geometry. Speaker notes name each figure's source.
 */
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');

const BRAND = path.join(__dirname, 'brand');

// tokens.json, base (light) and darkOverrides; accentSoft is accent at 14% over canvas.
const L = {
  canvas: 'FAFAF7', surface: 'F4F1EA', raised: 'EBEBE9', ink: '2E1E22', body: '4F3E42',
  muted: '62584D', line: 'DFD7CD', accent: '6A3A75', accentSoft: 'E6DFE5', red: 'A8321E',
};
const D = {
  canvas: '171410', surface: '25221C', raised: '2F2F2D', ink: 'F0E6E8', body: 'D8CBCE',
  muted: 'B5AB9D', line: '36332D', accent: 'C9A2D6', moss: '859164', sage: '91BAA1', pine: '376951',
};

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.title = 'Deforest Lens';
pres.author = 'Deforest Lens';
pres.theme = { headFontFace: 'Public Sans', bodyFontFace: 'Public Sans' };

const W = 13.333;
const M = 0.6; // side margin
const THIRD = (W - 2 * M - 2 * 0.32) / 3; // width of one of three cards

const png = (name) => 'image/png;base64,' + fs.readFileSync(path.join(BRAND, name)).toString('base64');
const icon = (name, color) => {
  const svg = fs.readFileSync(path.join(BRAND, 'icons', name + '.svg'), 'utf8').replace(/currentColor/g, '#' + color);
  return 'image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
};

for (const [name, c, mark] of [['LIGHT', L, 'mark-light.png'], ['DARK', D, 'mark-dark.png']]) {
  pres.defineSlideMaster({
    title: name,
    background: { color: c.canvas },
    objects: [
      { image: { x: M, y: 6.93, w: 0.24, h: 0.24, data: png(mark) } },
      { text: { text: 'Deforest Lens', options: { x: M + 0.34, y: 6.9, w: 3, h: 0.3, fontSize: 11, color: c.muted, margin: 0, valign: 'middle' } } },
      { placeholder: { options: { name: 'kicker', type: 'body', x: M, y: 0.45, w: W - 2 * M, h: 0.32, fontSize: 12, bold: true, color: c.accent, charSpacing: 2, margin: 0, valign: 'top' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.8, w: W - 2 * M, h: 0.8, fontSize: 34, bold: true, color: c.ink, margin: 0, valign: 'top', align: 'left' }, text: '' } },
    ],
    slideNumber: { x: W - M - 0.6, y: 6.9, w: 0.6, h: 0.3, fontSize: 11, color: c.muted, align: 'right' },
  });
}

// The parcel cut out of the logo mark, in the mark's own 24-unit box.
const PARCEL = [[5.5, 20.1], [15.9, 16.7], [18.2, 9.8], [15.1, 7.1], [14, 4.65], [8.8, 3.8], [7, 10.9], [5.5, 12.9]];
function parcel(slide, x, y, h, line, fill, transparency, width = 3) {
  const w = h * (12.7 / 16.3);
  const points = PARCEL.map(([px, py]) => ({ x: ((px - 5.5) / 12.7) * w, y: ((py - 3.8) / 16.3) * h }));
  points.push({ close: true });
  slide.addShape(pres.shapes.CUSTOM_GEOMETRY, { x, y, w, h, points, line: { color: line, width }, fill: { color: fill, transparency }, objectName: 'Parcel' });
}

function iconTile(slide, name, x, y, c, size = 0.62) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, rectRadius: 0.1, fill: { color: c === L ? L.accentSoft : D.raised }, line: { type: 'none' }, objectName: name + ' tile' });
  const pad = size * 0.22;
  slide.addImage({ data: icon(name, c.accent), x: x + pad, y: y + pad, w: size - 2 * pad, h: size - 2 * pad, altText: '' });
}

function card(slide, x, y, w, h, c) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: c === L ? L.surface : D.surface }, line: { color: c.line, width: 1 }, objectName: 'Card' });
}

function text(slide, t, opts) {
  slide.addText(t, { isTextBox: true, margin: 0, valign: 'top', fontFace: 'Public Sans', ...opts });
}

function heads(slide, kicker, title) {
  slide.addText(kicker, { placeholder: 'kicker' });
  slide.addText(title, { placeholder: 'title' });
}

// 1. Cover
pres.addSection({ title: 'Opening' });
{
  const s = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Opening' });
  s.addImage({ data: png('horizontal-dark.png'), x: 0.8, y: 0.75, w: 3.4, h: 3.4 * (178 / 1024), altText: 'Deforest Lens' });
  text(s, 'What public forest maps say about a farm plot', { x: 0.8, y: 2.0, w: 7.6, h: 2.0, fontSize: 44, bold: true, color: D.ink });
  text(s, 'and whether its file meets the EU’s rules', { x: 0.8, y: 4.15, w: 7.6, h: 0.6, fontSize: 22, color: D.body });
  text(s, [
    { text: 'Turing College capstone · Case 2, AI automation', options: { color: D.muted, breakLine: true } },
    { text: 'eudr-plot-evidence.vercel.app', options: { color: D.accent } },
  ], { x: 0.8, y: 5.45, w: 7.6, h: 0.8, fontSize: 15, paraSpaceAfter: 4 });
  parcel(s, 8.9, 1.1, 4.9, D.sage, D.pine, 55, 4);
  s.addNotes('Ten minutes, then five for questions. Order: Situation, Complication, Resolution.');
}

// 2. The problem
pres.addSection({ title: 'Situation' });
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Situation' });
  heads(s, 'SITUATION', 'The problem');
  text(s, [
    { text: 'The EU deforestation regulation (EUDR) covers seven goods', options: { bullet: true, breakLine: true } },
    { text: 'A seller must give each farm plot’s location', options: { bullet: true, breakLine: true } },
    { text: '…and show the land wasn’t forest cleared after the end of 2020', options: { bullet: true, breakLine: true } },
    { text: 'The location goes to the EU as a GeoJSON file, in a format the EU’s own page sets out', options: { bullet: true } },
  ], { x: M, y: 2.0, w: 6.3, h: 4.2, fontSize: 19, color: L.body, paraSpaceAfter: 16 });
  const goods = ['Cocoa', 'Coffee', 'Soy', 'Palm oil', 'Cattle', 'Rubber', 'Wood'];
  goods.forEach((g, i) => {
    const x = 7.55 + (i % 2) * 2.65;
    const y = 2.0 + Math.floor(i / 2) * 0.72;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.45, h: 0.56, rectRadius: 0.1, fill: { color: L.surface }, line: { color: L.line, width: 1 }, objectName: g });
    text(s, g, { x: x + 0.2, y, w: 2.1, h: 0.56, fontSize: 16, color: L.ink, valign: 'middle' });
  });
  card(s, 7.55, 5.1, 5.1, 1.35, L);
  text(s, 'End of 2020', { x: 7.85, y: 5.25, w: 4.6, h: 0.6, fontSize: 30, bold: true, color: L.accent });
  text(s, 'Land cleared of forest after this date is the question', { x: 7.85, y: 5.85, w: 4.6, h: 0.45, fontSize: 14, color: L.body });
  s.addNotes('Source: README; the EU’s GeoJSON page is cited on Deforest Lens’s /method page.\nDon’t give the law’s start date: it isn’t in the project’s docs and has moved more than once.');
}

// 3. Why it's hard
pres.addSection({ title: 'Complication' });
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Complication' });
  heads(s, 'COMPLICATION', 'Why it’s hard for a small exporter');
  const items = [
    ['LayersIcon', 'Two maps, two sites', 'JRC’s 2020 forest map and the Hansen tree-cover loss map each live on their own site, built for specialists.'],
    ['FileCheckIcon', 'Strict file rules', 'The EU’s page sets format rules: a shape that closes on its starting corner, an area written as a number. Even the EU’s own single-point example breaks one.'],
    ['UsersIcon', 'No mapping specialist', 'Small exporters and farmer groups rarely have one on hand.'],
  ];
  items.forEach(([ic, h, b], i) => {
    const x = M + i * (THIRD + 0.32);
    card(s, x, 2.0, THIRD, 3.5, L);
    iconTile(s, ic, x + 0.35, 2.35, L);
    text(s, h, { x: x + 0.35, y: 3.25, w: THIRD - 0.7, h: 0.5, fontSize: 20, bold: true, color: L.ink });
    text(s, b, { x: x + 0.35, y: 3.85, w: THIRD - 0.7, h: 2.3, fontSize: 15, color: L.body });
  });
  s.addNotes('Sources: README; docs/evaluation.md (the EU’s example files).');
}

// 4. The goal
pres.addSection({ title: 'Resolution' });
{
  const s = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Resolution' });
  heads(s, 'THE GOAL', 'One visit, two named maps, every error found');
  const b = { bold: true, color: D.ink };
  text(s, [
    { text: 'By ' }, { text: '24 November 2026', options: b }, { text: ', a person with ' }, { text: 'no mapping skills', options: b },
    { text: ' can draw or upload a farm plot on a live website and, in ' }, { text: 'one visit', options: b },
    { text: ', see what ' }, { text: 'two named public forest maps', options: b },
    { text: ' say about it since 2020, with every figure traceable to its source, and get a list of ' },
    { text: 'every EU format error', options: b }, { text: ' in their plot file.' },
  ], { x: M, y: 1.95, w: W - 2 * M, h: 1.9, fontSize: 21, color: D.body, lineSpacingMultiple: 1.15 });
  const smart = [
    ['S', 'Specific', 'One plot, two named maps, one file check'],
    ['M', 'Measurable', 'Ten known plots and the EU’s four example files'],
    ['A', 'Achievable', 'Free public data and free plans'],
    ['R', 'Relevant', 'The EUDR’s two asks: location and land history'],
    ['T', 'Time-bound', 'Live before the course ends on 24 November'],
  ];
  const tw = (W - 2 * M - 4 * 0.25) / 5;
  smart.forEach(([l, h, t], i) => {
    const x = M + i * (tw + 0.25);
    card(s, x, 4.2, tw, 2.25, D);
    text(s, l, { x: x + 0.25, y: 4.35, w: 1, h: 0.6, fontSize: 30, bold: true, color: D.moss });
    text(s, h, { x: x + 0.25, y: 4.95, w: tw - 0.5, h: 0.35, fontSize: 15, bold: true, color: D.ink });
    text(s, t, { x: x + 0.25, y: 5.35, w: tw - 0.45, h: 1.0, fontSize: 14, color: D.body });
  });
  s.addNotes('Specific: one plot, two named maps, one file check.\nMeasurable: the ten known plots and the EU’s four example files (the trust slide).\nAchievable: free public data, free plans. Relevant: the EUDR’s two asks. Time-bound: live before 24 November.');
}

// 5. What Deforest Lens does
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Resolution' });
  heads(s, 'RESOLUTION', 'What Deforest Lens does');
  const cw = (W - 2 * M - 0.32) / 2;
  const cards = [
    ['PinIcon', 'Look up a plot', 'Draw it, give a point and a radius, or upload the file. JRC’s share of forest in 2020 and Hansen’s hectares lost each year since 2021, each line naming its map.'],
    ['TreeIcon', 'Say what a map shows, never a verdict', null],
    ['FileCheckIcon', 'Check the plot file', 'Every rule on the EU’s own page. Faults with one right fix are corrected in a downloaded copy.'],
    ['PrinterIcon', 'Save, print, and ask the AI', 'Accounts, saved plots, a one-page evidence sheet. Three AI helpers on a model the person picks, each answer labelled AI-generated.'],
  ];
  cards.forEach(([ic, h, b], i) => {
    const x = M + (i % 2) * (cw + 0.32);
    const y = 1.95 + Math.floor(i / 2) * 2.4;
    card(s, x, y, cw, 2.15, L);
    iconTile(s, ic, x + 0.3, y + 0.3, L, 0.56);
    text(s, h, { x: x + 1.05, y: y + 0.36, w: cw - 1.35, h: 0.45, fontSize: 19, bold: true, color: L.ink });
    if (b) {
      text(s, b, { x: x + 1.05, y: y + 0.9, w: cw - 1.35, h: 1.15, fontSize: 14, color: L.body });
    } else {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 1.05, y: y + 0.95, w: 3.0, h: 0.42, rectRadius: 0.08, fill: { color: 'FFFFFF' }, line: { color: L.red, width: 1.25 }, objectName: 'Sample label' });
      text(s, 'Tree-cover loss detected', { x: x + 1.05, y: y + 0.95, w: 3.0, h: 0.42, fontSize: 14, bold: true, color: L.red, align: 'center', valign: 'middle' });
      text(s, 'A coloured label names its map. Never “compliant” or “low risk”.', { x: x + 1.05, y: y + 1.5, w: cw - 1.35, h: 0.55, fontSize: 14, color: L.body });
    }
  });
  s.addNotes('Sources: docs/presentation.md section 4; the README.');
}

// 6. Live demo
{
  const s = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Resolution' });
  heads(s, 'LIVE DEMO · ABOUT THREE MINUTES', 'Four steps on the live site');
  const steps = [
    ['Draw a plot over a cleared patch of the Amazon', 'The red label and the year of loss'],
    ['Upload a plot file with an error', 'The fix, and the corrected copy'],
    ['Ask the AI to explain the error', 'The AI-generated label'],
    ['Print the evidence sheet', 'Every source and the date'],
  ];
  const sw = (W - 2 * M - 3 * 0.3) / 4;
  steps.forEach(([h, b], i) => {
    const x = M + i * (sw + 0.3);
    card(s, x, 2.05, sw, 3.3, D);
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 2.35, w: 0.7, h: 0.7, fill: { color: D.pine }, line: { type: 'none' }, objectName: 'Step ' + (i + 1) });
    text(s, String(i + 1), { x: x + 0.3, y: 2.35, w: 0.7, h: 0.7, fontSize: 22, bold: true, color: D.ink, align: 'center', valign: 'middle' });
    text(s, h, { x: x + 0.3, y: 3.35, w: sw - 0.6, h: 1.4, fontSize: 19, bold: true, color: D.ink });
    text(s, b, { x: x + 0.3, y: 4.5, w: sw - 0.6, h: 0.7, fontSize: 15, color: D.body });
  });
  text(s, 'If the network fails: screenshots of the same four steps', { x: M, y: 5.65, w: 8, h: 0.35, fontSize: 13, color: D.muted, italic: true });
  s.addNotes('Plot: KP03 in docs/evaluation.md, centre -7.57488, -63.04779.\nFallback if the network fails: screenshots of the same four steps.');
}

// 7. The data
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Resolution' });
  heads(s, 'THE DATA · EVERY MAP IS READ ON THE SERVER', 'Four public sources');
  const rows = [
    ['TreeIcon', 'JRC Global Forest Cover 2020', 'Forest or not at the end of 2020: the EU’s own reference map'],
    ['ChartIcon', 'Hansen Global Forest Change v1.13', 'Tree-cover loss by year, to 2025'],
    ['ImageIcon', 'Sentinel-2 (Copernicus)', 'Satellite pictures, late 2020 and the last 90 days, only when asked for'],
    ['GlobeIcon', 'The EU’s country list', 'Quoted as background, never as a label on the plot'],
  ];
  rows.forEach(([ic, h, b], i) => {
    const y = 1.95 + i * 1.0;
    card(s, M, y, W - 2 * M, 0.84, L);
    iconTile(s, ic, M + 0.18, y + 0.14, L, 0.56);
    text(s, h, { x: M + 1.0, y, w: 4.6, h: 0.84, fontSize: 17, bold: true, color: L.ink, valign: 'middle' });
    text(s, b, { x: M + 5.8, y, w: 6.1, h: 0.84, fontSize: 15, color: L.body, valign: 'middle' });
  });
  iconTile(s, 'LockIcon', M, 6.05, L, 0.42);
  text(s, 'Nothing about a plot is kept unless a signed-in person saves it.', { x: M + 0.6, y: 6.05, w: 10, h: 0.42, fontSize: 14, color: L.muted, valign: 'middle' });
  s.addNotes('Source: README and /method.');
}

// 8. How far it can be trusted
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Resolution' });
  heads(s, 'EVALUATION · RUN ON THE LIVE SITE, 19 NOVEMBER 2026', 'How far it can be trusted');
  const stats = [
    ['10 of 10', 'known plots agree with both map makers’ own layers on the headline. The owner checked three by eye.'],
    ['4', 'EU example files read as the EU’s rules predict: the one slip in its own example, nothing in the other three.'],
    ['3 times', 'each AI helper was asked the same thing: the same columns, the same meaning, no number.'],
    ['22 of 22', 'checks that another person can’t read, change or delete your data. 10 of 10 tables protected.'],
  ];
  const sw = (W - 2 * M - 3 * 0.3) / 4;
  stats.forEach(([n, t], i) => {
    const x = M + i * (sw + 0.3);
    card(s, x, 1.95, sw, 2.85, L);
    text(s, n, { x: x + 0.3, y: 2.2, w: sw - 0.5, h: 0.85, fontSize: 40, bold: true, color: L.accent });
    text(s, t, { x: x + 0.3, y: 3.1, w: sw - 0.55, h: 1.6, fontSize: 14, color: L.body });
  });
  card(s, M, 5.1, W - 2 * M, 0.85, L);
  iconTile(s, 'AlertIcon', M + 0.18, 5.24, L, 0.56);
  text(s, [
    { text: 'What it can’t tell: ', options: { bold: true, color: L.ink } },
    { text: 'small differences at a plot’s edge, where the viewers’ pictures are coarser than the data.' },
  ], { x: M + 1.0, y: 5.1, w: W - 2 * M - 1.2, h: 0.85, fontSize: 15, color: L.body, valign: 'middle' });
  s.addNotes('All from docs/evaluation.md. Deleting an account removed every row it had.\nEV-1, EV-2: a few percent of a plot put in a neighbouring year.');
}

// 9. What was hard
pres.addSection({ title: 'Close' });
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Close' });
  heads(s, 'CHALLENGES', 'What was hard');
  const items = [
    ['AlertIcon', 'Keeping the AI away from numbers', 'Any answer with a digit or number word is refused. The model kept writing “two corners” and was refused about one answer in five, until the instructions named plain substitutes.'],
    ['ScaleIcon', 'Choosing a model on an organisation’s key', 'The first choice was blocked, so models were tried live: 3 of 17 cheap models kept every rule.'],
    ['WrenchIcon', 'Neon in place of Supabase', 'Sign-in and row-level security built by hand.'],
    ['BookIcon', 'What a map shows, not what the law decides', 'Every label names its map; “compliant” and “low risk” are refused everywhere.'],
    ['LockIcon', 'Directing a coding agent safely', 'Plans, task branches, reviewed pull requests, and a plan of its own for stronger limits.'],
  ];
  const cw = (W - 2 * M - 0.4) / 2;
  items.forEach(([ic, h, b], i) => {
    const col = i < 3 ? 0 : 1;
    const row = i < 3 ? i : i - 3;
    const x = M + col * (cw + 0.4);
    const y = 1.95 + row * 1.55;
    iconTile(s, ic, x, y + 0.05, L, 0.56);
    text(s, h, { x: x + 0.8, y, w: cw - 0.8, h: 0.4, fontSize: 17, bold: true, color: L.ink });
    text(s, b, { x: x + 0.8, y: y + 0.45, w: cw - 0.8, h: 1.0, fontSize: 14, color: L.body });
  });
  s.addNotes('Sources: src/lib/ai.ts and plan 4 Q22; plan 8’s trial.md; README; CLAUDE.md; docs/plans/.');
}

// 10. What's next
{
  const s = pres.addSlide({ masterName: 'LIGHT', sectionTitle: 'Close' });
  heads(s, 'NEXT', 'What’s next');
  const items = [
    ['OutlineIcon', 'Three new pages', 'Next steps, Settings and Country overview'],
    ['LockIcon', 'Stronger limits on the coding agent', 'A plan of its own, approved and ready to start'],
    ['UsersIcon', 'Real users', 'So far nobody but the builder has used the live pages'],
  ];
  items.forEach(([ic, h, b], i) => {
    const x = M + i * (THIRD + 0.32);
    card(s, x, 2.0, THIRD, 3.5, L);
    iconTile(s, ic, x + 0.35, 2.35, L);
    text(s, h, { x: x + 0.35, y: 3.25, w: THIRD - 0.7, h: 0.85, fontSize: 20, bold: true, color: L.ink });
    text(s, b, { x: x + 0.35, y: 4.2, w: THIRD - 0.7, h: 1.0, fontSize: 15, color: L.body });
  });
  s.addNotes('Sources: plan 6 tasks 12 to 14; plan 7; docs/status.md (not verified: no person has used the live pages).');
}

// 11. Thank you
{
  const s = pres.addSlide({ masterName: 'DARK', sectionTitle: 'Close' });
  s.addImage({ data: png('mark-dark.png'), x: 0.8, y: 1.6, w: 1.3, h: 1.3, altText: 'Deforest Lens mark' });
  text(s, 'Thank you', { x: 0.8, y: 3.2, w: 7.5, h: 1.1, fontSize: 54, bold: true, color: D.ink });
  text(s, 'Questions?', { x: 0.8, y: 4.3, w: 7.5, h: 0.6, fontSize: 24, color: D.body });
  text(s, 'eudr-plot-evidence.vercel.app', { x: 0.8, y: 5.3, w: 7.5, h: 0.45, fontSize: 17, color: D.accent });
  parcel(s, 8.9, 1.1, 4.9, D.sage, D.pine, 55, 4);
}

// pptxgenjs writes folder entries into the zip, which cloud services such as OneDrive refuse to
// open; jszip comes with pptxgenjs, so drop them here.
const JSZip = require('jszip');
(async () => {
  const src = await JSZip.loadAsync(await pres.write({ outputType: 'nodebuffer' }));
  const zip = new JSZip(); // zip.remove() on a folder would delete its files too, so copy the files instead
  for (const f of Object.values(src.files).filter((f) => !f.dir)) zip.file(f.name, await f.async('nodebuffer'), { createFolders: false });
  const out = path.join(__dirname, 'deforest-lens.pptx');
  fs.writeFileSync(out, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  console.log('wrote', out);
})();
