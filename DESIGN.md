---
name: CNN Lab
description: One sheet of a handwriting workbook where six CNN models write their answer to one digit and the teacher marks them in red.
colors:
  teacher-red: "#d0453a"
  red-ink: "#a8302a"
  red-wash: "#fff4f2"
  blue-pen: "#2f56a0"
  paper: "#fbfbf7"
  paper-white: "#ffffff"
  ink: "#1b1b1b"
  graphite: "#33363c"
  muted-print: "#4f5662"
  ruling-blue: "#c6d4ea"
  guide-blue: "#9fb6d9"
  blotting-blue: "#d9e3f3"
typography:
  display:
    fontFamily: "Kalam, Segoe Print, Bradley Hand, cursive"
    fontSize: "calc(var(--row-h) * 0.95)"
    fontWeight: 400
    lineHeight: 0.9
  headline:
    fontFamily: "Andika, Segoe UI, Noto Sans, sans-serif"
    fontSize: "38px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Andika, Segoe UI, Noto Sans, sans-serif"
    fontSize: "clamp(20px, 1.75vw, 26px)"
    fontWeight: 700
    lineHeight: 1.15
  figure:
    fontFamily: "Andika, Segoe UI, Noto Sans, sans-serif"
    fontSize: "clamp(26px, 2.3vw, 40px)"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Andika, Segoe UI, Noto Sans, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Andika, Segoe UI, Noto Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  hand-small:
    fontFamily: "Kalam, Segoe Print, Bradley Hand, cursive"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.1
rounded:
  none: "0px"
spacing:
  line: "44px"
  line-2: "88px"
  line-3: "132px"
  margin-line: "56px"
  sheet-left: "88px"
  sheet-right: "48px"
components:
  button-primary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.blotting-blue}"
    textColor: "{colors.ink}"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "48px"
  corruption-tab:
    textColor: "{colors.muted-print}"
    padding: "4px 10px 6px"
  corruption-tab-selected:
    textColor: "{colors.ink}"
  writing-box:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.none}"
    width: "min(100%, clamp(264px, round(down, calc(100vh - 548px), 44px), 528px))"
  answer-cell:
    textColor: "{colors.graphite}"
    typography: "{typography.display}"
    padding: "0 14px 0 16px"
    height: "clamp(132px, round(down, calc((100vh - 264px) / 3), 44px), 264px)"
  model-input-thumb:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.none}"
    size: "76px"
---

# Design System: CNN Lab

## Overview

**Creative North Star: "The Tidy Workbook Page"**

The whole interface is one sheet of a primary-school handwriting workbook (buku tulis halus). Near-white exercise paper is ruled in pale blue every 44px with one red margin line down the left; the presenter writes a single digit in a framed writing box, six pupils (three architectures, each trained in PyTorch and TensorFlow) write their answers into a ruled table, and the teacher marks each answer in red pen. Everything printed on the sheet is set in Andika, a literacy face; everything written by hand (the answers, sample digits) is pencil in Kalam.

Density is that of a filled worksheet, not a dashboard: the answer table takes the right two-thirds and every vertical measure snaps to the ruling, so text sits on the lines. Structure comes from ruled ink lines of different weights, never from shadows, tinted cards, or rounded panels. The page is built to be read from the back of a defense room on a projector, so the answer digits are enormous and the probability figure beside them is the next loudest thing.

Indonesian is the language of the sheet. Every user-facing string, including errors, stays in Indonesian.

**Key Characteristics:**
- Pale-blue 44px ruling and a red margin line drawn on the body itself; components align to it.
- Pencil answers in Kalam at roughly a full row height; printed labels in Andika.
- Red belongs to the teacher: hand-drawn SVG ticks, crosses, and rings, plus the notes that report a change.
- Ruled ink borders, square corners, no shadows.
- One motion moment: answers are written in, then marked.

## Colors

A paper-and-ink palette: graphite on warm near-white, pale-blue ruling, and a single red pen.

### Primary
- **Teacher's Red** (teacher-red): the red pen. Stroke color of every tick, cross, and ring mark, and the 2px margin line of the sheet. Graphic use only; it is never a fill and never body text.
- **Corrected Red Ink** (red-ink): the text-safe darker red for the teacher's written notes: the "n dari 6 jawaban berubah" count, a negative pp change, a framework disagreement, the manifest catatan_akurasi notes, and error messages.
- **Red Wash** (red-wash): the pale fill behind the error banner only.

### Secondary
- **Blue Ballpoint** (blue-pen): the keyboard focus ring (3px outline, 3px offset) and nothing else.

### Neutral
- **Exercise Paper** (paper): the page and theme color, under the ruling.
- **Clean Sheet White** (paper-white): the inside of framed areas (writing box, buttons, model-input thumbnails), so framed objects read as a separate slip on the page.
- **Printer's Ink** (ink): body text, all structural rules and frames, the selected tab underline, the slider fill and thumb.
- **Pencil Graphite** (graphite): the predicted digits and the hatched probability bars; slightly softer than ink so answers read as pencil.
- **Faded Print** (muted-print): secondary labels, captions, parameters, baseline text, and the "Hasil sebelumnya" state of stale answers.
- **Ruling Blue** (ruling-blue): the page ruling, the dashed midlines of the writing box, and hairline table row rules.
- **Guide Blue** (guide-blue): the writing-box top and base guides, the dotted trace digit, column dividers between PyTorch and TensorFlow, the tab baseline, and the unfilled slider track.
- **Blotting Blue** (blotting-blue): button hover and text selection.

### Named Rules
**The Teacher's Pen Rule.** Red is the teacher's alone: marks, the margin line, and notes about whether an answer changed or a step failed. No red buttons, red fills, red headings, or red decoration.

**The Blue Ballpoint Rule.** Blue-pen appears only as the focus ring; the paler blues are ruling and guides, never emphasis.

## Typography

**Display Font:** Kalam (with Segoe Print, Bradley Hand, cursive)
**Body Font:** Andika (with Segoe UI, Noto Sans, sans-serif)

**Character:** Andika is a printed school primer, plain and unambiguous at distance; Kalam is a confident pencil hand. Both load locally from @fontsource (latin subset, weights 400 and 700); the σ sign has no latin glyph and falls back to a system face.

### Hierarchy
- **Display** (Kalam 400, 0.95 x answer-row height, line-height 0.9): the predicted digit in each of the six answer cells. Fixed 68px below 700px.
- **Headline** (Andika 700, 38px, line-height 1.15, -0.01em): the sheet title only. 44px on large screens (1700 x 1000 and up), 32px on phones.
- **Title** (Andika 700, 20–26px, line-height 1.15): architecture row labels and section headings (writing box 20px, answer toolbar 24px, detail and notes 26px).
- **Figure** (Andika 700, 26–40px, line-height 1, tabular numerals): the softmax probability beside each answer; the slider value is the same voice at 34px.
- **Body** (Andika 400, 18px, line-height 1.5): running text; detail intros capped at 70ch, notes at 60ch. 20px on large screens, 17px on phones.
- **Label** (Andika 400, 15px, Faded Print): parameters, captions, baselines, legend, footer. Never smaller than 13px.
- **Hand Small** (Kalam 400, 22–26px): handwritten digits inside tables (compact summary, probability distribution rows).

### Named Rules
**The Pencil and Print Rule.** Kalam is used only for digits the models or the presenter write. Every label, number with a unit, heading, and control is printed in Andika.

**The Tabular Figures Rule.** Every probability, parameter count, slider value, and timing uses tabular numerals so columns hold still while values change.

## Layout

The sheet is a ruled page: body background draws a 1px ruling-blue line every 44px and a 2px teacher-red margin line 56px from the left; content starts 32px past the margin (88px) with 48px on the right, up to 1900px wide.

**The Ruling Rule.** Vertical sizes are whole multiples of the line, computed with CSS `round()` so they snap: the header is 2 lines, every heading and tab strip is 1 line, the "Yang dilihat model" block is 3 lines (heading line, then thumbnails beside the description; auto height below 1100px), the canvas action row is 2 lines, section gaps are 2 lines. Answer rows are `round(down, (100vh - 264px) / 3, 44px)` clamped to 132–264px; the writing box is `round(down, 100vh - 548px, 44px)` clamped to 264–528px. A new block either takes a whole number of lines or sits inside one.

- **Desktop (1100px and up):** two columns, input column `clamp(320px, 27vw, 500px)` and the answer table, gap `clamp(32px, 4vw, 72px)`. The answer table is a 3 x 2 grid: architecture rows, PyTorch and TensorFlow columns, label column `clamp(170px, 14vw, 230px)`.
- **Short-viewport compact mode (min-width 1100px and max-height 820px):** the writing box earns back height (`100vh - 440px`), the action row and buttons shrink to one line (40px buttons, 16px text), the preview drops to 2 lines with 56px thumbnails and its description hidden, so the full sheet fits a 768–820px tall projector.
- **Tablet (1099px and below):** one column; the input area splits into two columns and a compact prediction table appears beside the slider; rows fixed at 176px, writing box up to 440px.
- **Phone (699px and below):** the ruling tightens to 36px, the margin line moves to 14px, the table header is hidden and each cell carries its own framework label; digits 68px.
- **Narrow (380px and below):** the preview stacks and the clean-baseline text is dropped, keeping only the pp change.

## Elevation & Depth

Flat by construction: there are no shadows anywhere. Depth and grouping come from ruled ink of graded weight, like a workbook's printed rules: 2px ink for frames and major dividers (writing box, table head, detail section top), 1.5px ink for row rules and thumbnail frames, 1.5px guide-blue for the column divider between frameworks, and 1px ruling-blue for table hairlines. Framed areas sit on paper-white against the paper page; that small step is the only tonal layering.

**The Ruled Ink Rule.** If something needs separating, rule a line under or beside it. Never lift it with a shadow, a tinted panel, or a card.

## Shapes

Square everywhere (0px radius). Frames are full ruled rectangles only where the page would have one (the writing box, buttons, thumbnails); everything else is separated by single horizontal or vertical rules, never boxed. The primary button carries a 4px bottom rule instead of 2px, a heavier printed underside, not a shadow. Round forms are reserved for the teacher's hand (the ring mark around a changed digit) and the native slider thumb.

## Components

### Buttons
Printed controls stamped on the page: confident, square, framed in ink.
- **Shape:** square corners (0px), 2px ink frame, 48px minimum height (40px in compact mode).
- **Primary (Contoh MNIST):** paper-white fill, ink text 17px bold, 2px frame with a 4px bottom edge.
- **Secondary (Hapus):** same frame at 2px all round.
- **Hover / Focus:** fill shifts to blotting-blue over 160ms ease-out; focus is the blue-pen ring. Disabled at 45% opacity.
- **Text actions (Nol, Coba lagi):** unframed, Faded Print or red-ink text that underlines on hover with a 4px offset.
- **Icons:** Lucide line icons at 15–22px sit beside a text label inside controls only; never standalone, never decorative.

### Tabs (corruption type)
- **Style:** Noise / Blur / Salt & pepper on one ruled line, 1.5px guide-blue baseline, Faded Print text.
- **State:** selected tab gets a 3px ink underline and bold ink text; hover darkens to ink.

### Inputs / Fields
- **Slider:** 4px track filled in ink up to the value and guide-blue beyond; ink thumb ringed in paper-white. Its value is written large beside the label (σ 0,3 at 34px) with tested levels marked beneath in 15px labels.

### Writing Box (signature)
A square paper-white frame (2px ink) with handwriting guides: solid guide-blue lines at 18% and 84%, dashed ruling-blue midlines at 40% and 62%. Empty state shows a dotted Kalam trace digit and a printed prompt. An MNIST sample is shown inverted, as pencil on paper (display only, `invert(1)`, multiply, pixelated), with its "MNIST #n · Label asli" caption on a 1.5px ink rule beneath.

### Answer Table (signature)
The 3 x 2 grid of answers. Each cell: the pencil digit in graphite, then the probability figure, then the clean baseline ("tanpa gangguan: 7 · 100,0%") and the pp change in Label size. A red tick (unchanged) or cross (changed) sits top right; a changed digit is also ringed in red. Row labels show architecture, parameter count, seed, and whether both frameworks agree (red-ink when they differ). While a request is pending the previous answers stay in Faded Print with marks at 45% and the toolbar reads "Hasil sebelumnya".

### Model Input Thumbnails
Two 76px squares ("Asli" and "Dengan gangguan"), 1.5px ink frame, pixelated. **The True Input Rule.** These always show the real 32 x 32 model input, white on black; any inversion to pencil-on-paper happens only in the writing box.

### Teacher's Marks
Hand-drawn SVG strokes (tick, two-stroke cross, ring) in teacher-red, 4.5px round-capped (ring 3.5px). The same tick marks the verified state in the header and the legend.

### Motion
**The Written, Not Faded Rule.** The one motion moment: a changed digit wipes in left to right over 560ms (ease-out `cubic-bezier(0.16, 1, 0.3, 1)`), staggered 70ms across the six cells; its red mark then draws itself over 360ms (`cubic-bezier(0.65, 0, 0.35, 1)`), the cross's second stroke after it, a ring over 620ms. Nothing else moves except 160ms hover color changes and the loading spinner. `prefers-reduced-motion` removes all of it.

## Do's and Don'ts

### Do:
- **Do** snap every new block to the 44px line (36px on phones) using `round()`, as the header, headings, rows, and writing box do.
- **Do** write answers in Kalam graphite and print everything else in Andika.
- **Do** separate with ruled ink lines of the established weights (2px, 1.5px, 1px).
- **Do** keep red for the teacher: SVG marks, the margin line, and red-ink notes about changes, disagreement, accuracy notes, and errors.
- **Do** show the softmax figure as "probabilitas" next to its clean baseline and pp change; it is not accuracy or calibrated confidence.
- **Do** keep the manifest catatan_akurasi notes visible in the notes section.
- **Do** label ONNX CPU timings as local CPU timings, not as a PyTorch-vs-TensorFlow speed comparison or thesis GPU latency.
- **Do** keep PyTorch and TensorFlow side by side in each architecture row with equal weight.
- **Do** load fonts locally (@fontsource); the sheet must render offline.
- **Do** keep user-facing copy in Indonesian.

### Don't:
- **Don't** add shadows, rounded containers, tinted cards, or a dashboard grid of tiles.
- **Don't** use red for buttons, fills, headings, or decoration.
- **Don't** invert or restyle the "Yang dilihat model" thumbnails; they show the true model input.
- **Don't** animate anything beyond the write-in and pen-draw sequence, and never without the reduced-motion off switch.
- **Don't** use Kalam for labels or Andika for written answers.
- **Don't** load fonts or assets from a network.
