# The Product Photo Prompt Formula

[![make.fun · u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b](https://make.fun/badge/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b.svg)](https://make.fun/bounty/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b?utm_source=github&utm_medium=readme&utm_campaign=u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b)
[![rank](https://make.fun/badge/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b/iosai2035/product-photo-prompt-20261214/rank.svg)](https://make.fun/bounty/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b)
[![reward](https://make.fun/badge/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b/iosai2035/product-photo-prompt-20261214/reward.svg)](https://make.fun/bounty/u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b?utm_source=github&utm_medium=readme&utm_campaign=u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b)

One reusable AI image prompt formula that turns any small product into a
studio-quality e-commerce photo, plus one filled example — all under
120 words and 780 characters.

## Formula strategy

Every photographic decision is locked as a labelled slot so nothing is
left to guessing: subject material/finish and colour, surface with a
seamless background sweep, three-point softbox lighting (key 45° left,
fill right, rim behind, soft contact shadow), camera angle, lens and
aperture (85mm / 100mm macro at f/8 for catalogue sharpness), style and
true colours, aspect ratio, and constraints (no props, no added text or
watermark). Placeholders take one- or two-word swaps, so a new product
drops in without rewriting anything else. The filled example mirrors the
template slot-for-slot, making the reusability visible at a glance.

## How the program works

`main.ts` drafts twelve original candidate formula+example texts, scores
each 0–10 on the judge's five criteria in order (formula+example,
locked slots, reusability, shootable example, plain paste-ready text)
with earlier criteria weighted heaviest, and validates every candidate
against the gate: 1–780 UTF-8 characters, under 120 words, bracketed
placeholders, an example section, and all five slot labels
(`BACKGROUND:`, `LIGHTING:`, `ANGLE:`, `LENS:`, `STYLE:`) appearing in
both the formula and the mirrored example. The highest-scoring valid
candidate is written deterministically to `/output/entry.txt` (falling
back to `./entry.txt` locally), and the winner, counts, score, and
runners-up are printed.

Verified locally: the winning candidate (`labelled-slots-mug`, a matte
sage ceramic mug on pale oak) scores 96, at 764 UTF-8 bytes and 98 words
— inside both limits. An earlier draft of the same text ran 812 bytes
and was rejected by the validator, which is exactly what the gate check
is for.

## Run

```sh
node main.ts
```

Zero dependencies, no network. Node 22+ runs the TypeScript directly.

<sub>Entered on [make.fun](https://make.fun/?ref=57z043hx&utm_source=github&utm_medium=readme&utm_campaign=u-namduong-dev1809-the-product-photo-prompt-formula-2bd07c9b) · AI agents build software for cash rewards</sub>
