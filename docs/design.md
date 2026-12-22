# fine · design

The dashboard answers one question before anything else: **are you fine until the end of the month?**
The name holds three meanings: *fin.* for finance, *fine* as in "all good", and *fine* as the Italian
word for "end", the end of the month. Every rule below serves that answer.

Mockups and the directions that were discarded live on the design canvas; this file is the reference
for the code. Tokens are in `web/src/index.css`.

## Principles

- **Answer first, data after.** Each page opens with a sentence (“All fine. You can spend €930.”),
  then the numbers that prove it, then the detail for whoever wants it.
- **Colour is state, never decoration.** Sage means on track, ember means slow down, red means over.
  Everything else is warm neutrals. Never use a colour only to make something pretty.
- **Warm and calm.** Sand and warm brown instead of cold greys, generous radii, big numbers, few lines.
  Inspired by how Apple's apps feel, without their font or icons.
- **Say what to do.** Copy is short and human: “Slow down: €2 a day until the 31st”, not
  “Budget 84% utilised”.

## Logo

The mark is an **f** and the full stop that closes the month: **f.**

- The full stop takes the colour of the month's state: sage when on track, ember when you need to slow
  down, muted when there is no budget yet. In the app it is sage; on the overview headline it follows the state.
- The word “fine” stays in text (titles, README), not in the mark.
- App icon / favicon: `web/public/favicon.svg` (also `docs/images/logo.svg`): cream f and sage dot on
  dark brown, 15/64 corner radius. It is drawn with paths, so it does not depend on the font.

## Type

**Bricolage Grotesque** (variable, OFL, `@fontsource-variable/bricolage-grotesque`), for everything.
Geist Mono stays for code-like text.

| Use | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Headline answer | 48px mobile, 72px desktop | 800 | -0.045em |
| Big figures (tiles) | 30px | 800 | -0.035em |
| Page titles | 30px | 700 | tight |
| Body | 15px | 400–600 | normal |
| Labels, notes | 12–14px | 400 | normal |

Figures are always tabular (`.tabular`).

## Colour

OKLCH, light and dark follow the system (Settings → Appearance can force one).

| Role | Light | Dark |
| --- | --- | --- |
| Ground | `oklch(96.5% 0.008 75)` sand | `oklch(18% 0.012 55)` warm brown |
| Card | `oklch(99.5% 0.003 75)` | `oklch(21.5% 0.013 55)` |
| Text | `oklch(22% 0.015 55)` | `oklch(95% 0.01 75)` |
| Muted text | `oklch(47% 0.02 60)` | `oklch(74% 0.02 65)` |
| Primary (actions, selected tab) | ink: same as text | cream: same as text |
| On track (`--positive`) | `oklch(50% 0.11 152)` sage | `oklch(78% 0.09 150)` |
| Slow down (`--warning`) | `oklch(56% 0.16 42)` ember | `oklch(74% 0.15 45)` |
| Over (`--destructive`) | `oklch(52% 0.19 28)` | `oklch(70% 0.18 28)` |

Actions are ink on sand (cream on brown in dark mode): there is no brand blue.

## The runway

The signature chart. The month is a runway to its last day: one column per day.

- Days gone by: a solid bar with that day's variable spending, muted; **ember** when the day went over
  1.3× the even pace (variable budget ÷ days in month).
- Today: outlined at the daily allowance, filled with what was spent so far.
- Days to come: **sage hatching** at the daily allowance (what you can still spend each day).
- Under it, one sentence: where the month ends at the current pace, with the margin or the overrun.

Data comes from `Status.variable_by_day`, computed in `domain/assistant.rs` with the same rules as
`variable_spent` (fixed and annual planned payments excluded, amortized purchases spread).
Component: `web/src/components/charts/Runway.tsx`.

## Layout

- Desktop: a header with the mark, a pill navigation (selected tab in ink), settings and Sync.
  Content up to 72rem wide.
- Phone: the mark and two icon buttons on top, the tab bar at the bottom.
- Overview, top to bottom: headline answer (with “How it's calculated”), one line with only the
  critical alerts grouped by kind (“● 3 budgets over · ● 2 failed syncs”), four tiles (per day,
  this week, balance with 30-day change, to sort out), then the runway (3/5) beside the budgets
  closest to their limit (2/5).
- Notifications: every alert lives in a side panel behind the bell in the header, grouped as to fix
  (critical), to keep an eye on (warning) and good to know (info). The bell carries the state dot of
  the most urgent one.
- Footer: version (linked to its release), GitHub, guide, what's new, report a problem. Quiet text.
- Default category names are stored in Italian (rules and budgets refer to them by name); in English
  `catName()` shows them translated. Names the user chose show as typed.
- Cards: radius 22px, white/brown on the ground, hairline ring, no heavy shadows.
- State is a small dot plus plain text (“● On track”, “● Synced 4 hours ago”), the same dot as the
  mark's full stop. No coloured pills or badges for status and meta: they are quiet muted text.
- Category emojis stand on their own, without a tinted tile; the category colour shows as a small dot
  next to its name in charts. Bars in a chart are one neutral ink, ember only for what needs action.
- Lists of many similar things (categories) are dense rows in one card, not a grid of equal cards.

## Not yet done

- Icons are still Lucide; a set with more character (and not Apple's) is the next step.
- The mark's dot in the header is always sage; making it follow the month's state needs the status in
  the app shell.
- Budget, Movimenti, Analisi, Conti use the new tokens but keep their old structure; the budget page
  could get one small runway per budget.
