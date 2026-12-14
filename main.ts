// The Product Photo Prompt Formula — make.fun entry
// Drafts original formula+example candidates, scores each against the
// judge's five criteria (in order), validates against the gate, and
// deterministically emits the winner. Zero dependencies, no network.

import { writeFileSync, mkdirSync } from "node:fs";

type Candidate = {
  name: string;
  text: string;
  // Judge criteria, in order, each 0-10:
  // 1 formula+example exists  2 every photographic decision locked as a slot
  // 3 reusable by 1-2 word swaps  4 example resolves into a shootable scene
  // 5 plain, compact, paste-ready
  scores: [number, number, number, number, number];
};

const WEIGHTS = [3, 3, 2, 1.5, 0.5]; // earlier criteria matter most

const candidates: Candidate[] = [
  {
    name: "labelled-slots-mug",
    // Revision after first run: the original draft scored highest but ran
    // 812 UTF-8 bytes, over the 780 gate. Trimmed filler words and gave
    // BACKGROUND its own colon label, matching the other four slots, so
    // every photographic decision is unmissable and the example mirrors
    // the template slot-for-slot.
    text: `FORMULA: Studio e-commerce photo of [PRODUCT: material, colour] centred on [SURFACE]. BACKGROUND: seamless [colour] sweep. LIGHTING: three-point softboxes—key 45° left, fill right, rim behind, soft contact shadow. ANGLE: [three-quarter slightly above / eye-level hero]. LENS: [85mm/100mm macro], f/8, label sharp. STYLE: [minimal premium/catalogue-clean], true colours, [4:5/1:1], no props, no text/watermark.
EXAMPLE: Studio e-commerce photo of matte sage ceramic mug centred on pale oak. BACKGROUND: seamless warm-white sweep. LIGHTING: three-point softboxes—key 45° left, fill right, rim behind, soft contact shadow. ANGLE: three-quarter slightly above. LENS: 85mm, f/8, glaze sharp. STYLE: minimal premium, true colours, 4:5, no props, no text/watermark.`,
    scores: [10, 10, 9, 9, 9],
  },
  {
    name: "serum-bottle-glass",
    text: `FORMULA: [PRODUCT] on [SURFACE]. BACKGROUND: seamless [colour]. LIGHTING: [key/fill/rim setup]. ANGLE: [view]. LENS: [focal length, aperture]. STYLE: [mood], [ratio], no props, no text.
EXAMPLE: Amber glass serum bottle with black dropper cap on wet slate. BACKGROUND: seamless charcoal. LIGHTING: softbox left, reflector right, rim behind. ANGLE: eye-level hero. LENS: 100mm macro, f/8. STYLE: clinical premium, 4:5, no props, no text.`,
    scores: [9, 8, 8, 9, 9],
  },
  {
    name: "watch-hero",
    text: `FORMULA: Hero shot of [PRODUCT: finish] floating over [BACKGROUND]. LIGHTING: dramatic [setup]. ANGLE: [dynamic view]. LENS: [lens]. STYLE: [luxury mood], [ratio].
EXAMPLE: Steel diver watch with navy dial over deep-blue gradient. LIGHTING: hard rim lights. ANGLE: tilted three-quarter. LENS: 100mm macro. STYLE: luxury, 1:1.`,
    scores: [8, 7, 7, 8, 8],
  },
  {
    name: "one-line-minimal",
    text: `FORMULA: [PRODUCT] on [BACKGROUND], [LIGHTING], [ANGLE], [LENS], [STYLE], studio quality.
EXAMPLE: White sneaker on white, soft light, side view, 85mm, clean catalogue style.`,
    scores: [7, 5, 8, 6, 10],
  },
  {
    name: "lifestyle-props",
    text: `FORMULA: [PRODUCT] styled with [PROPS] on [SURFACE] in a [SETTING]. LIGHTING: window daylight. ANGLE: [view]. LENS: [lens]. STYLE: [lifestyle mood], [ratio].
EXAMPLE: Ceramic mug beside croissant and linen napkin on a café table by a window. LIGHTING: morning daylight. ANGLE: 45 degrees above. LENS: 50mm. STYLE: cosy lifestyle, 4:5.`,
    scores: [8, 6, 6, 8, 7],
  },
  {
    name: "colour-pop",
    text: `FORMULA: [PRODUCT] centred on bold [BACKGROUND colour] sweep, hard shadow. LIGHTING: direct flash. ANGLE: straight-on. LENS: [lens]. STYLE: pop-art, [ratio], no text.
EXAMPLE: Red lipstick tube on electric-yellow sweep, hard shadow. LIGHTING: direct flash. ANGLE: straight-on. LENS: 85mm. STYLE: pop-art, 1:1, no text.`,
    scores: [8, 7, 7, 7, 8],
  },
  {
    name: "technical-spec-sheet",
    text: `FORMULA: [PRODUCT: material, finish, colour, dimensions] on [SURFACE]. BACKGROUND: seamless [colour] sweep. LIGHTING: key softbox 45° left at 2:1 ratio, fill right, rim behind, diffused contact shadow. ANGLE: [three-quarter slightly above / eye-level]. LENS: [85mm/100mm macro], f/8-f/11, full depth of field. STYLE: [catalogue-clean], colour-calibrated, [4:5/1:1], no props, no reflections, no text.
EXAMPLE: Brushed-steel insulated bottle, matte black, on light-grey stone. BACKGROUND: seamless white sweep. LIGHTING: key softbox 45° left, fill right, rim behind. ANGLE: eye-level. LENS: 85mm, f/8. STYLE: catalogue-clean, 4:5, no props, no text.`,
    scores: [9, 10, 8, 8, 6],
  },
  {
    name: "skincare-pastel",
    text: `FORMULA: [PRODUCT] on [pastel SURFACE], seamless [BACKGROUND]. LIGHTING: soft diffused daylight. ANGLE: [view]. LENS: [lens]. STYLE: fresh, airy, [ratio].
EXAMPLE: Frosted glass cream jar on blush-pink surface, seamless cream background. LIGHTING: soft diffused daylight. ANGLE: slightly above. LENS: 85mm. STYLE: fresh and airy, 4:5.`,
    scores: [8, 6, 7, 8, 8],
  },
  {
    name: "dark-moody",
    text: `FORMULA: [PRODUCT] emerging from darkness on [SURFACE]. LIGHTING: single spotlight. ANGLE: [low view]. LENS: [lens]. STYLE: cinematic, [ratio].
EXAMPLE: Black perfume bottle on polished black stone. LIGHTING: single spotlight from above. ANGLE: low hero view. LENS: 100mm. STYLE: cinematic, 4:5.`,
    scores: [7, 6, 6, 7, 8],
  },
  {
    name: "flat-lay",
    text: `FORMULA: Top-down flat lay of [PRODUCT] on [SURFACE] with [negative space]. LIGHTING: even overhead softbox. ANGLE: directly above. LENS: [lens]. STYLE: [minimal], [ratio], no text.
EXAMPLE: Leather card wallet on cream linen, generous negative space. LIGHTING: even overhead softbox. ANGLE: directly above. LENS: 50mm. STYLE: minimal, 1:1, no text.`,
    scores: [8, 7, 6, 8, 8],
  },
  {
    name: "question-form",
    text: `FORMULA: What product? [PRODUCT]. Where? [SURFACE/BACKGROUND]. Light? [LIGHTING]. View? [ANGLE]. Lens? [LENS]. Look? [STYLE].
EXAMPLE: Wooden hairbrush on bamboo mat, white background, softbox light, three-quarter view, 85mm, natural catalogue look.`,
    scores: [7, 7, 7, 6, 6],
  },
  {
    name: "jewellery-macro",
    text: `FORMULA: Macro studio photo of [PRODUCT: metal/stone] on [SURFACE]. BACKGROUND: seamless [colour]. LIGHTING: twin softboxes, rim behind, no harsh reflections. ANGLE: [three-quarter]. LENS: 100mm macro, f/8. STYLE: [luxury minimal], [ratio], no props, no text.
EXAMPLE: Gold hoop earrings on ivory silk. BACKGROUND: seamless ivory sweep. LIGHTING: twin softboxes, rim behind. ANGLE: three-quarter. LENS: 100mm macro, f/8. STYLE: luxury minimal, 1:1, no props, no text.`,
    scores: [9, 9, 7, 8, 8],
  },
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validate(c: Candidate): string[] {
  const problems: string[] = [];
  const chars = [...c.text].length; // code points; UTF-8 length checked below
  const bytes = new TextEncoder().encode(c.text).length;
  if (bytes < 1 || bytes > 780) problems.push(`gate: ${bytes} UTF-8 bytes (need 1-780)`);
  if (wordCount(c.text) >= 120) problems.push(`words: ${wordCount(c.text)} (need <120)`);
  if (!/FORMULA:/.test(c.text)) problems.push("missing FORMULA section");
  if (!/EXAMPLE:/.test(c.text)) problems.push("missing EXAMPLE section");
  // All five photographic decisions must appear as colon labels, in both
  // the formula and (mirrored) the example, so none can be guessed at.
  for (const slot of ["LIGHTING:", "BACKGROUND:", "ANGLE:", "LENS:", "STYLE:"]) {
    const occurrences = c.text.split(slot).length - 1;
    if (occurrences < 2) problems.push(`slot ${slot} appears ${occurrences}x (need formula + example)`);
  }
  if (!/\[[^\]]+\]/.test(c.text)) problems.push("missing bracketed placeholders");
  void chars;
  return problems;
}

function weightedScore(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

const ranked = candidates
  .map((c) => ({ c, problems: validate(c), score: weightedScore(c) }))
  .sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name));

const winner = ranked.find((r) => r.problems.length === 0);
if (!winner) {
  console.error("No candidate passed validation:");
  for (const r of ranked) console.error(`  ${r.c.name}: ${r.problems.join("; ")}`);
  process.exit(1);
}

let outPath = "/output/entry.txt";
try {
  mkdirSync("/output", { recursive: true });
  writeFileSync(outPath, winner.c.text + "\n", "utf8");
} catch {
  outPath = "./entry.txt";
  writeFileSync(outPath, winner.c.text + "\n", "utf8");
}

console.log(`Winner: ${winner.c.name} (score ${winner.score})`);
console.log(`Chars (UTF-8 bytes): ${new TextEncoder().encode(winner.c.text).length} / 780`);
console.log(`Words: ${wordCount(winner.c.text)} / <120`);
console.log(`Written to: ${outPath}`);
console.log("---");
console.log(winner.c.text);
console.log("---");
console.log("Runners-up:");
for (const r of ranked.filter((r) => r !== winner).slice(0, 5)) {
  const note = r.problems.length ? ` [invalid: ${r.problems.join("; ")}]` : "";
  console.log(`  ${r.c.name}: score ${r.score}, ${wordCount(r.c.text)} words${note}`);
}
