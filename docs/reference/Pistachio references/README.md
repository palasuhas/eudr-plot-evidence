# Pistachio references

*Gathered 2026-11-16 by an unattended run of plan 5, task 1. The photos and their licences change
only if the palette is measured again.*

*Plan 6 replaced most of this palette on 2026-11-16 (PR #6); this folder is the record of plan 5's
palette.*

**Purpose.** The owner asked for the app's colours to be taken from pistachios, with the share of
each colour and the gradient's split taken from pictures. This folder holds the pictures, where each
came from and under what licence, the script that measured them, and what it found, so every colour
in the app can be traced back to a photograph.

**Summary.**

- **Five photographs from Wikimedia Commons**, two CC0 and three public domain, so none needs
  credit to be reused. Each is the 1280-pixel copy Commons serves, not the original file.
- **What they show:** the shell is a warm cream at a hue of about 36°, its shade a brown at about
  33°, and the skin is mostly red-brown, with a rose-mauve end at about 346°. **No photo shows the
  violet the draft palette assumed.** The accent is taken from the rose end.
- **Shares:** of the nut, shell and brown cover 93% and the skin 7%. Of skin plus brown, the skin is
  11%. Those set the accent's share of a screen and the gradient's split.
- **How to run it again:** `measure.mjs`, then `palette.mjs`, both from the repository's root. Each
  says in its header what it does.

## The photographs

None of the copies was changed beyond the resizing Commons does when it serves a smaller copy. Each
file's licence was read from Commons's own record of it, on 2026-11-16.

| File here | Title on Commons | Author | Licence | Shows |
|---|---|---|---|---|
| `shells-pile.jpg` | [Pile of pistachios.jpg](https://commons.wikimedia.org/wiki/File:Pile_of_pistachios.jpg) | Alexas_Fotos, via Pixabay's archive | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | A heap of roasted nuts in their shells |
| `kernels-loose.jpg` | [LOOSE PISTACHIO.jpg](https://commons.wikimedia.org/wiki/File:LOOSE_PISTACHIO.jpg) | Ranjithkumar Murugesan | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | Shelled kernels with their skin |
| `kernels-handful.jpg` | [A handful of pistachio nuts.jpg](https://commons.wikimedia.org/wiki/File:A_handful_of_pistachio_nuts.jpg) | Miansari66 | Public domain, as marked on its page | Shelled kernels on pale paper |
| `shells-open.jpg` | [ARS pistachio.jpg](https://commons.wikimedia.org/wiki/File:ARS_pistachio.jpg) | Scott Bauer, USDA Agricultural Research Service (image K7054-1) | Public domain, as a work of the US government | Five split shells on grey stone |
| `hulls-on-tree.jpg` | [Pistacia vera Fruto 2010-8-20 CampodeCalatrava.jpg](https://commons.wikimedia.org/wiki/File:Pistacia_vera_Fruto_2010-8-20_CampodeCalatrava.jpg) | Javier martin | Public domain, as marked on its page | Hulled nuts ripening on the tree |

Credit is not required for any of the five; it is given above anyway. Unsplash, the second choice,
was not needed.

## What was measured

- [`measure.mjs`](measure.mjs) draws each photo in a sealed headless Chrome, reads its pixels, sorts
  every pixel into cream, brown, plum, green or other by its hue and lightness, and groups each photo
  into twelve main colours. It writes [`measurements.md`](measurements.md) and `measurements.json`.
- [`palette.mjs`](palette.mjs) takes the hues and shares from there, solves each colour's lightness
  so it clears the plan's contrast floors, and writes `palette.json`, the swatch page
  [`swatches.html`](swatches.html) and its picture [`swatches.png`](swatches.png). It fails if any of
  its 82 pairings misses its floor; none does.

**Why the accent is rose, not violet.** Pooling every skin pixel and splitting it by hue, 85% is
red-brown and 15% rose-mauve; violet is 0.1%. The red-brown sits beside the error colour's hue, so
the accent takes the rose end, about `#78515A` in the photos. The error colour moved to a brighter
true red to stay apart from it.

**Why the gradient is mostly brown.** The gradient's two colours are skin plum into hull brown, as
the plan recommends, split by their measured shares: the skin is 11% of skin plus brown, so the
blend's midpoint sits at 11%. The swatch page shows an even split beside it for comparison.

**Green is not measured.** The photos' only green is the olive of leaves, which does not read as
"passed". Green's job here is its usual meaning, so its hue is the usual one, 145°.

## Not verified

- The sorting rule is a judgement written in `measure.mjs`, not a standard. "Brown" mixes the
  shell's shade, the hull and the skin's brown side, because pixels cannot tell them apart.
- `kernels-handful.jpg` is shot on pinkish paper, which counts as cream; `shells-open.jpg` on grey
  stone, which counts as other. Both lean the shares.
- The colours are as a screen shows the JPEG, with no colour profile handled.
- Only the screenshot of the swatch page was looked at, by Claude; the owner has not seen it.
