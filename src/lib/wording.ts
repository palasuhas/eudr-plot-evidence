/**
 * PURPOSE
 *
 *   The app's fixed words live in one place, so the same idea is never said two ways. The first
 *   is what the app shows when a source has no value for a spot.
 *
 * SUMMARY
 *
 *   - NOT_AVAILABLE is the one wording for a value a source does not have, in full, never shortened.
 *   - The forest map's answer is said as what the map labels the spot, never as a verdict.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Every reader returns this constant instead of a blank, a zero or a guess, and every screen and
 *   export shows it as it is.
 *
 * → ../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
export const NOT_AVAILABLE = 'Not available'

/* What the forest map's value says, attributed to the map: evidence, never a verdict. */
export const GFC2020_WORDS: Record<string, string> = {
  forest: 'The map labels this spot Forest.',
  'not forest': 'The map labels this spot Non-forest.',
}

export const ONE_SPOT_ONLY =
  'This is what one map shows at one spot. It says nothing about the rest of a plot, or about any change since 2020.'
