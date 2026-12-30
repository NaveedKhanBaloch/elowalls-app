# Design notes: shared system

Canvas: 412 × 917 (Android frame). All numbers are dp/pt at that width.

## How reliable each number is

| Mark | Source |
| --- | --- |
| **exact** | Read from Figma node 8:2 (Home) on 2026-12-30. Also covers every shared component and text style used on Home. |
| *measured* | Measured from the combined screenshot (each phone is only ~301 px wide). Expect ±1–2 dp. |

Figma's monthly MCP quota ran out after the Home call. Do not retry in later sessions; ask the owner for 2x PNG exports instead (QUESTIONS.md, Q3).

Reference images: `reference/`. The `*-crop.png` files are enlarged crops, so they are soft and colour-shifted. **Never sample colours from them**: `#6FE3D1` appears as `#8DE0D1`. Surfaces below were matched to tokens after allowing for that shift.

## Colours

`app-handoff/design/tokens.ts` → `app.colors` is the source for the nine base colours. Four tokens are `null` there but exist in Figma, and two are missing. The app supplies these in `src/theme/tokens.ts`, which imports the handoff file and adds the values below (BACKEND-REQUESTS.md, B14 asks to add them upstream).

| Token | Value (Figma #RRGGBBAA) | Used for |
| --- | --- | --- |
| glass | `#17363B99` **exact** | Icon buttons, unselected chips |
| glass-stroke | `#EAF4F224` **exact** | 1 px border on glass |
| nav-surface | `#10292DE0` **exact** | Bottom nav; detail sheet (*inferred*) |
| scrim | `#0A1F2294` **exact** | Free and Unlock badges |
| primary-soft | `#6FE3D129` **exact** | Active nav item, selected plan (*inferred*) |
| on-accent | `#2A1C05` **exact** | Text on gold |
| danger, success, warning | not in the app palette | Proposed: reuse the web dark values `#F87171`, `#4ADE9A`, `#F5B25A` (Q14) |

Gradients use `#0A1F21` (one digit different from `bg` `#0A1F22`). Treat that as a rounding slip and use `bg`.

- Tile scrim: vertical, bg 0% → 15% at 55% → 90%. **exact**
- Featured scrim: horizontal, bg 92% → 20% at 70% → 0%. **exact**
- Page glow: ellipse 560 × 360 at (−40, −200), primary at 13%, blur 80. **exact**. Ship it as a pre-rendered image, not a live blur.

## Type (all exact)

| Style | Font | Size / line | Tracking |
| --- | --- | --- | --- |
| Display/Large | Instrument Serif Regular (+ Italic for the second line) | 44 / 46 | −0.5 |
| Display/Medium | Instrument Serif Regular | 32 / 36 | −0.3 |
| Title/Large | Inter SemiBold | 20 / 26 | −0.2 |
| Title/Small | Inter SemiBold | 16 / 22 | −0.1 |
| Body/Regular | Inter Regular | 15 / 22 | 0 |
| Body/Small | Inter Regular | 13 / 18 | 0 |
| Label/Medium | Inter Medium | 14 / 18 | 0 |
| Label/Small | Inter Medium | 12 / 16 | 0.2 |
| Overline | Label/Small, uppercase | 12 / 16 | 1.2 |
| Lock clock | Inter Light, *measured* ≈ 96 | | |

## Spacing and radius

Spacing values in use: 2, 4, 6, 8, 10, 12, 14, 18, 20, 22, 24. Screen margin 20 (24 on Welcome and Unlock). Section gap 22. Grid gap 12.
Radius: pill 999, featured 28, tile 20, sheet top 28 *measured*, plan and sponsor cards 20 *measured*.

## Components

| Component | Spec |
| --- | --- |
| StatusBar | Mock only. Use the real system bar with light content. |
| IconButton | 44 circle, glass + 1 px glass-stroke, blur 8, icon 20. Small: 36 on tiles, 10 from top and right. Expand the touch area to 48. **exact** |
| Chip | Padding 18 × 10, pill, Label/Medium. Default: glass + 1 px `border`. Selected: fill `text`, label `on-primary`. Gap 8. The visible chip is 38–40 high, so add hitSlop to reach 48. **exact** |
| Badge | Padding 10 × 5, gap 4, icon 13, Label/Small. Free: scrim, no icon. Unlock: scrim + lock. Plus (`exclusive` tier): `accent` fill, `on-accent`, crown. **exact** |
| WallpaperTile | 176 × 312, radius 20, tile scrim, badge top-left 10, heart top-right 10, text at left 14 / bottom 14: Title/Small then Label/Small muted, gap 2. **exact** |
| FeaturedCard | 300 × 188, radius 28, featured scrim, content at (20, 48), gap 6: overline (primary), Display/Medium, Body/Small muted, CTA pill 14 × 8 with Label/Small. **exact** |
| CollectionCard | 180 × 170, radius 20, tile scrim, text at left 14 / bottom 14. *measured on Explore* |
| Button | Height 52, pill, Title/Small. Primary: `primary`/`on-primary` + soft teal glow. Accent: `accent`/`on-accent`. Text: no fill. *measured* |
| BottomNav | 372 × 72 pill, 20 from the sides, padding-x 14, nav-surface, blur 12, 1 px glass-stroke, shadow 0/12/16 black 40%. Items: padding 10 × 8, gap 4, icon 22, Label/Small. Active: primary-soft pill, primary colour. Sits 16 above the gesture bar. **exact** |
| Bottom fade | 160 high, transparent → bg, behind the nav. **exact** |

Responsive rule: tile width = (screen − 2 × 20 − 12) / 2 with ratio 176:312. The Figma pair is 364 wide inside a 372 area, leaving an 8 dp gap at the right. Filling the width (180 × 319 at 412) matches the Explore cards and is what we will build.

Blur on Android: `expo-blur` needs the blurred content wrapped in `BlurTargetView`, and is only efficient on Android 12+. Use real blur for the nav, header buttons and detail sheet on Android 12+ and iOS. Use the solid token on older Android, for badges and hearts inside scrolling grids, and when "reduce transparency" is on.

## Assets

`assets/icons/` holds the 12 SVGs from Home. Still needed: back, share, download, check, filter sliders. These are plain 2 px round-cap line icons; I will draw them to match unless Figma exports are supplied.
