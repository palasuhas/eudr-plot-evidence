/**
 * PURPOSE
 *
 *   The short list of AI models a person can pick from when Deforest Lens puts its findings into plain words.
 *   Every part of Deforest Lens reads the menu from here, so the button, the server, the method page and the
 *   checks can never disagree about which models exist.
 *
 * SUMMARY
 *
 *   - Two models, chosen by the owner from plan 8's trial: Google's Gemma 4 and OpenAI's GPT-6
 *     Luna. Both kept Deforest Lens's rules in every trial answer.
 *   - The first entry is the default, picked already when a person opens an AI button.
 *   - A model joins only at or below GPT-6 Luna's price, and after keeping the rules in a trial.
 *   - Each entry says which settings its model accepts, so the server sends it nothing it ignores,
 *     and turns down the thinking a model does before it answers, which can use up the room for
 *     the answer itself (plan 13, task 2).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Why not in ai.ts
 *     ai.ts is server-only, and the menu in the browser needs the names too. Ids and names are not
 *     secret; the server still checks a sent id against this list (ai.ts, modelFor).
 *   id
 *     OpenRouter's exact id, pinned, never a "latest" alias, so an answer names what really wrote it.
 *   Order
 *     Gemma 4 first: the owner's default (P8D-5). Luna is the model Deforest Lens used alone before plan 8.
 *   temperature, effort, checked
 *     Read by hand from OpenRouter's model list (GET /api/v1/models) on the date in `checked`, and
 *     pinned like the id: a setting that changes upstream changes here only after a new trial.
 *     `temperature` is whether the model's supported_parameters list it. `effort` is set for a
 *     model that reasons unless told otherwise (reasoning.default_enabled): the lowest effort at
 *     which it kept Deforest Lens's rules in plan 13's live run. Luna lists "none", but with no
 *     thinking it wrote digits into explanations and dropped decimals from coordinates, so it gets
 *     "low" (owner, 2026-11-27). Null for a model that does not reason unless asked, which is sent
 *     no reasoning setting at all.
 *
 * → ./ai.ts, ../components/AiText.tsx, ./method.ts
 * → ../../docs/plans/8-model-menu/model-menu.md#what-the-owner-decided
 * → ../../docs/plans/8-model-menu/trial.md
 */
export const MODELS = [
  { id: 'google/gemma-4-31b-it', maker: 'Google', name: 'Gemma 4', temperature: true, effort: null, checked: '2026-11-27' },
  { id: 'openai/gpt-6-luna', maker: 'OpenAI', name: 'GPT-6 Luna', temperature: false, effort: 'low', checked: '2026-11-27' },
] as const satisfies readonly { id: string; maker: string; name: string; temperature: boolean; effort: string | null; checked: string }[]

export type Model = (typeof MODELS)[number]
