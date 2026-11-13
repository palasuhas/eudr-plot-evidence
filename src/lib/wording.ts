/**
 * PURPOSE
 *
 *   The app's fixed words live in one place, so the same idea is never said two ways. The first
 *   is what the app shows when a source has no value for a spot.
 *
 * SUMMARY
 *
 *   - NOT_AVAILABLE is the one wording for a value a source does not have, in full, never shortened.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Every reader returns this constant instead of a blank, a zero or a guess, and every screen and
 *   export shows it as it is.
 *
 * → ../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
export const NOT_AVAILABLE = 'Not available'
