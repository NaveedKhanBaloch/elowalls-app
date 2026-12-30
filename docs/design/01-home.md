# 01 Home (node 8:2)

Reference: `design/screens/01 Home.png`. Box positions are exact.

Content column starts at y 48 (status bar 40 + 8), left 20, section gap 22.

| Section | Spec | Data |
| --- | --- | --- |
| Header | Logo mark 28 + "Elowalls" Title/Large, gap 8. Right: search, bell, gap 10. The bell is hidden until Phase 7 (Q13). | Static |
| Headline | Display/Large: "Wallpapers for" / italic primary "your mood". Body/Regular muted: "Fresh, hand-edited art every day." (Figma says "morning"; changed by Q15.) Gap 8. | Static |
| Filter chips | All, Trending, New, Popular, Dark. Horizontal scroll that bleeds off the right edge. | Trending/New/Popular = `sort`. Dark = `tag=dark` (Q11; needs that tag used on the website). |
| Featured carousel | FeaturedCards, gap 12, next card peeks. | Card 1: `todays_drop`. Then: `collections`. |
| Section header | "Latest wallpapers" Title/Large, "See all" Label/Medium primary. | |
| Grid | Two columns, gap 12, infinite scroll. | `GET /wallpapers?sort=…` |
| Bottom | Fade + BottomNav. | |

Where the API and the design differ
- The API's drop has no name, so "Blue Hour" cannot be shown. Use the server `title` (e.g. "Latest drop") and `cards.length` for the count. Overline is "TODAY'S DROP" only when `isToday`, otherwise "LATEST DROP". (B9)
- The second card in Figma also says "TODAY'S DROP". For a collection, show "COLLECTION" or "PACK" from `kind`.
- Tile meta "Space · 4K": cards carry neither category nor resolution. Show the title only until B8 is done; never guess.
- `trending`, `editors_picks` and `colors` sections are not in Figma. Render them in server order below the carousel, as horizontal tile rows and colour dots. Skip unknown section keys safely.
- `new` is only a marker: it is where the infinite grid begins.

States
- Loading: skeleton for the carousel and four tiles. Header, headline and chips are immediate.
- Empty (production today returns only the `new` marker and 0 wallpapers): friendly empty state, no blank carousel.
- Error with no cache: error state + Retry. Error with cache: keep content, show a toast.
- Offline: cached Home + a slim offline banner.
- Changing a chip swaps only the grid and keeps the header position.

Ads: `home_grid` native units in the grid, only after consent and never above the fold.
