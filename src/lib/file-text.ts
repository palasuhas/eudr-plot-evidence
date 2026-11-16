/**
 * PURPOSE
 *
 *   A person's plot file or spreadsheet arrives as bytes, and the app works on text. Excel's plain
 *   "CSV" is saved in the older Windows encoding, so read as the web's usual UTF-8 its umlauts and
 *   accents turn into broken marks, in headings and in plot names. This reads the bytes as UTF-8
 *   first and, only if that leaves broken marks, as Excel wrote them.
 *
 * SUMMARY
 *
 *   - UTF-8 text, with or without a byte-order mark, is read as it is.
 *   - Bytes that are not UTF-8 are read as Windows-1252, the encoding German and other western
 *     European Excel uses for "CSV".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   decodeText
 *     Runs in the browser, on the chosen file, before anything is sent. ponytail: one fallback
 *     encoding only; a file in another old encoding still shows wrong letters, and saving it as
 *     "CSV UTF-8" is the way round (review RV4-5).
 *
 * → ../components/FileCheck.tsx
 * → ../../scripts/spreadsheet.test.mjs
 */
export function decodeText(bytes: ArrayBuffer | Uint8Array): string {
  const text = new TextDecoder().decode(bytes)
  return text.includes('�') ? new TextDecoder('windows-1252').decode(bytes) : text
}
