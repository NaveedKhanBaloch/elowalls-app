# 05 Explore (node 12:175)

Reference: `design/screens/05 Explore.png`. Box positions are exact.

| Element | Position / style |
| --- | --- |
| Title | "Explore" Display/Medium, x 20, y ≈ 71. |
| Search field | (20, 108), 372 × 52 pill, glass + stroke. Search icon, muted placeholder "Search moods, colours, styles", filter icon at right. |
| Browse by colour | Title/Small, y ≈ 191. |
| Colour dots | 46 circles from y 214 with a 2 px glass-stroke. Gap 10 between items; an item is as wide as its label if that is wider (Midnight). Label/Small muted below. Scrolls sideways. |
| Categories header | Title/Small, "See all" Label/Medium primary, y ≈ 313. |
| Category grid | Two columns, 180 × 170, radius 20, gap 12, from y 344. Title/Small name + Label/Small muted count. |
| Sponsor card | (20, 716), 372 × 90, radius 20, `surface` + stroke. Icon 48 radius 12 at x 35, "Sponsored", name, one line, Install pill 66 × 34. |
| BottomNav | Explore active. |

Behaviour: the search field opens Search with the keyboard up. The filter icon opens Search with the filter sheet up. Colour → colour results. Category → `/c/{slug}`.

Data
- Colours: `GET /colors` (name, hex, count).
- Categories: `GET /categories` returns only name and slug, with no cover or count. Until B8, the app reads both from `GET /wallpapers?category={slug}&pageSize=1` (first card's picture + `meta.total`): real data, one extra cached request per visible category.
- Collections (`GET /collections`) are not on this Figma screen but matter for App Store guideline 4.3. Add a "Collections" row below Categories.

**Conflict:** the sponsor card has no matching placement. Config allows only `home_grid`, `listing_grid`, `below_related`, and there is no sponsor feed (B6). It stays hidden until config offers a placement for it.

States: each section loads, fails and retries on its own. A section with no data is hidden. If all are empty, show one empty state. Offline shows cached sections.
