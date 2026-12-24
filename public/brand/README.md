# Artwork provenance

**Purpose.** Record where the public artwork came from so publication does not depend on an
unverified stock image or a missing redistribution permission.

**Summary.**

- The landing page's hero picture, `forest-edge.jpg`, is an AI-generated photo made for this
  project and chosen by the owner from eight on 2026-12-24. The runner-up is kept in the
  repository, and no page shows it.
- `field-atlas.jpg`, the hero before it, is an OpenAI ImageGen illustration made for this project,
  on the owner's word of 2026-11-26. No page shows it now.
- `step-{place,evidence,record}.svg`, original drawings made for this project by Codex on
  2026-11-24, were removed on 2026-12-24: the landing page's steps now use the app's own icons.
  They had replaced three raster files whose source the owner could not confirm; those files stay
  in the owner's private pre-cleanup backup and out of publication history.
- Existing signatures and source-card illustrations retain the dated evidence described below.

## The hero picture

`forest-edge.jpg` was generated on 2026-12-24 with `google/gemini-3.1-flash-image` through
OpenRouter, on the course's key. The owner asked for a photorealistic picture and chose this one,
number 3 of eight. It shows no real place, so the page captions it "AI-generated picture, not a
real place".

- **Prompt, in short:** a drone photo, tilted, with no horizon, of farmland cut into the edge of a
  rainforest: young crop rows, thin dawn mist, a winding river, warm low sun, one outlined plot
  right of centre and quieter land where the page's cards sit.
- **The plot's marking is drawn by code.** The model painted a plum line; a second request to it
  removed the line, and a script drew the white line and plum corner dots along the same edge and
  darkened the land outside. A line drawn by code is sharper and even.
- **Size:** made at 5504 by 3072 pixels, kept here at 2752 by 1536 to keep the file small.

### The runner-up

The owner also liked number 7, cocoa rows surrounded by forest (2026-12-24: "7 looks good too -
just document this for now"). It is kept at
[`docs/reference/landing-photos/photo-7-cocoa-in-forest.jpg`](../../docs/reference/landing-photos/photo-7-cocoa-in-forest.jpg),
made the same way, and no page shows it.

## The earlier hero picture

The cleanup of 2026-11-24 removed `field-atlas.jpg` because no record named its source. On
2026-11-26 the owner confirmed it was generated with OpenAI ImageGen, like the source cards
below, and asked for it back. The file is byte-for-byte the one first committed on 2026-11-20.
The date it was generated and the prompt used are not recorded.

## Retained artwork

The source cards at `public/sources/{gfc2020,hansen,sentinel2}.jpg` are documented as OpenAI
ImageGen illustrations in [plan 6's implementation record](../../docs/plans/6-redesign/redesign-tasks.md#interface-autorun-19-november-2026).
The same record identifies the branding-chat handoff for `pine-rose.svg` and `night-moss.svg`;
[the redesign plan](../../docs/plans/6-redesign/redesign.md) records the owner's ChatGPT brand-kit request.

The five pistachio reference photos have individual source, author and CC0/public-domain records
in [their reference index](../../docs/reference/Pistachio%20references/README.md). Those records
are retained. This inventory does not grant a new licence to any third-party work.
