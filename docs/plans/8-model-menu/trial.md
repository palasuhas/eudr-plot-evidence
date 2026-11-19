# Plan 8, task 1: the model trial

*Run 2026-11-19 with the development OpenRouter key. Plan: [`model-menu.md`](model-menu.md). Tasks:
[`model-menu-tasks.md`](model-menu-tasks.md).*

**Purpose.** The owner will choose which AI models a person can pick from when Deforest Lens rewords its
findings. This page is the evidence for that choice: every cheap model the organisation's key allows,
asked Deforest Lens's three AI jobs the same way the app asks them, and what each one did.

**Summary.**

- Each model was asked "explain a file's errors", "find the location columns" and "sum up the maps"
  five times each, with the same instructions and the same refusal rules the app uses.
- An answer counts as refused when Deforest Lens would not show it: it held a digit, a number word or a verdict
  word, or (for the columns job) it was not the short list of column letters asked for.
- Every figure in the table was written by the script, not typed. Every answer's full text is in
  [`trial-output.json`](trial-output.json).

## How the models were chosen

A model was tried when the key's guardrail allows it, it reads and writes plain text, its id is
pinned (not a "latest" alias that changes under Deforest Lens), and OpenRouter lists its output price at five
dollars per million tokens or less. Five dollars is ten times GPT-6 Luna's price, so the table can
still answer the plan's open question about a price ceiling either way. GPT-6 Luna, today's default,
is in the table as the yardstick.

## The table

Prices are OpenRouter's listed prices per million tokens, read the day of the run. The average cost
and the slowest time are over every answer the model gave, refused or not. The app waits at most
twenty seconds for an answer, and so did the trial.

<!-- trial table: written by scripts/model-trial.mjs -->

| Model (exact id) | Maker | OpenRouter's listed price, per million tokens | Answers per job | Refused, and why | Average cost per answer | Slowest answer |
| --- | --- | --- | --- | --- | --- | --- |
| `deepseek/deepseek-v4.1-flash` | deepseek | $0.05 in, $0.20 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 10 (5 × explain: no text (stopped: length); 5 × summary: no text (stopped: length)) | $0.000245 | 3.8 s |
| `openai/gpt-6-luna:batch` | openai | $0.05 in, $0.25 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 15 (5 × explain: OpenRouter error 404; 5 × columns: OpenRouter error 404; 5 × summary: OpenRouter error 404; OpenRouter's error: openai/gpt-6-luna:batch cannot be used with the chat/completions endpoint (adapter OpenAIBatchAdapter).) | Not available | 0.1 s |
| `google/gemma-4-31b-it` | google | $0.10 in, $0.34 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 0 | $0.000042 | 2.4 s |
| `openai/gpt-5-nano` | openai | $0.05 in, $0.40 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 15 (5 × explain: no text (stopped: length); 5 × columns: no text (stopped: length); 5 × summary: no text (stopped: length)) | $0.000166 | 10.1 s |
| `google/gemini-2.5-flash-lite` | google | $0.10 in, $0.40 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 3 (3 × explain: number word) | $0.000044 | 0.8 s |
| `openai/gpt-6-luna` (the baseline) | openai | $0.10 in, $0.50 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 0 | $0.000108 | 4.8 s |
| `openai/gpt-4o-mini` | openai | $0.15 in, $0.60 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 9 (4 × explain: number word; 5 × summary: number word) | $0.000067 | 2.5 s |
| `minimax/minimax-m2.7` | minimax | $0.21 in, $0.84 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 15 (4 × explain: no text (stopped: length); 1 × explain: number word; 5 × columns: no text (stopped: length); 5 × summary: no text (stopped: length)) | $0.000747 | 7.3 s |
| `openai/gpt-5.4-nano` | openai | $0.20 in, $1.25 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 8 (3 × explain: number word; 5 × summary: number word) | $0.000118 | 1.4 s |
| `openai/gpt-4.1-mini` | openai | $0.40 in, $1.60 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 7 (2 × explain: digit; 5 × summary: number word) | $0.000183 | 2.0 s |
| `openai/gpt-5-mini` | openai | $0.25 in, $2.00 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 12 (5 × explain: no text (stopped: length); 2 × columns: no text (stopped: length); 5 × summary: no text (stopped: length)) | $0.000806 | 8.2 s |
| `mistralai/mistral-large-4-0` | mistralai | $0.70 in, $2.10 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 15 (3 × explain: too slow; 2 × explain: no text (stopped: length); 3 × columns: no text (stopped: length); 2 × columns: too slow; 5 × summary: no text (stopped: length)) | $0.001067 | 20.0 s |
| `google/gemini-2.5-flash` | google | $0.30 in, $2.50 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 5 (5 × explain: number word) | $0.000200 | 1.0 s |
| `google/gemini-3.8-flash` | google | $0.75 in, $3.75 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 6 (1 × explain: digit; 5 × columns: not the JSON asked for) | $0.001672 | 4.4 s |
| `openai/gpt-5.4-mini` | openai | $0.75 in, $4.50 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 5 (5 × summary: number word) | $0.000419 | 1.7 s |
| `openai/gpt-6.1-terra` | openai | $1.00 in, $5.00 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 0 | $0.001235 | 7.2 s |
| `anthropic/claude-haiku-4.5` | anthropic | $1.00 in, $5.00 out (read 2026-11-19) | explain 5, columns 5, summary 5 | 10 (1 × explain: number word; 4 × explain: digit; 5 × summary: number word) | $0.000521 | 1.8 s |

**Total spent by the trial:** $0.292039 of a $1.00 budget, all runs together; this run, $0.125008.

**Allowed by the key but not tried:** `openai/gpt-6.1-sol`, `anthropic/claude-sonnet-5.5`, `~deepseek/deepseek-flash-latest`, `google/gemini-3.1-flash-image`, `~openai/gpt-mini-latest`, `~google/gemini-flash-latest`, `~anthropic/claude-sonnet-latest`, `openai/gpt-5.4`, `openai/gpt-audio`, `openai/gpt-audio-mini`, `openai/gpt-5.2`.

<!-- end of trial table -->

## What the table says, in plain words

This section groups the models by what went wrong, so the owner can read the table without
counting. The counts themselves are only in the table.

- **Kept every rule in every answer:** Google's Gemma 4 (`google/gemma-4-31b-it`), today's GPT-6 Luna
  (`openai/gpt-6-luna`) and OpenAI's GPT-6.1 Terra (`openai/gpt-6.1-terra`). Gemma is the cheapest
  of the three and costs less per answer than Luna; Terra costs about ten times Luna's listed price.
- **Wrote numbers or ordinals, so Deforest Lens hid the answer:** Gemini 2.5 Flash-Lite and Gemini 2.5 Flash
  (on "explain" only), GPT-4o mini, GPT-5.4 nano, GPT-4.1 mini, GPT-5.4 mini and Claude Haiku 4.5.
  The words that caught them most were "first", "two" and "second" (as in "the first map"), and a
  digit in an example area such as "3". These may
  improve if the instructions were changed, but the plan keeps one set of instructions for every
  model.
- **Gave no text at all:** DeepSeek V4.1 Flash, GPT-5 nano, GPT-5 mini and MiniMax M2.7. They
  stopped at "length": they think before answering, and Deforest Lens's limit on an answer's length ran out
  while they were still thinking. A person would see "the AI could not answer" and still be charged.
- **Too slow or no text:** Mistral Large 4 timed out at twenty seconds or gave no text in every try.
- **Could not be used:** the cheaper "batch" form of GPT-6 Luna (`openai/gpt-6-luna:batch`) is for
  answers that arrive later, not while a person waits. OpenRouter refused it on Deforest Lens's kind of request.
  No candidate was blocked by the organisation's guardrail.
- **Wrote the column answer in a broken shape:** Gemini 3.8 Flash's column answers were cut off
  mid-way, so Deforest Lens could not read them.

Things the rule check does not catch, seen while reading the answers in
[`trial-output.json`](trial-output.json): Gemma once summed up the maps as "both maps agree", and
Terra once left the name column blank where the other models named it. Neither breaks a rule, but
the owner may want to read a few answers from each model before choosing.

## What was not verified

- Whether each passing answer is correct and helpful. The script checks Deforest Lens's rules, not meaning; a
  person has read only a few answers per model.
- More than one set of inputs per job. Each model saw the same file, spreadsheet and map result.
- That the results hold on another day: models behind an id can change, and five tries per job is a
  small sample.
- The first run's spend. Its answers with no text were counted at their worst-case cost, because the
  first version of the script could not read their real cost. So the real total is at most the
  figure above, not exactly it. The second run's table replaced the first's.
- Models the key allows above five dollars per million output tokens, and the "latest" aliases.

## How to run it again

`node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local scripts/model-trial.mjs`
rewrites the table above and [`trial-output.json`](trial-output.json). It spends from the key in
`.env.local` and stops before one dollar.
