# 02 Wallpaper detail (node 10:105)

Reference: `design/screens/02 Wallpaper detail.png`. Box positions are exact.

| Element | Position / style |
| --- | --- |
| Wallpaper | Full-bleed behind the status bar, `cover`. Slight dark gradient at the top. |
| Back | IconButton 44 at (20, 48). |
| Favourite, Share | IconButtons 44, right edge 20, gap 10. |
| Lock preview: date | Centred, y ≈ 137, Label/Medium, text. |
| Lock preview: clock | Centred, y ≈ 198, Inter Light ≈ 96. |
| Preview switch | 310 × 42 pill at (51, 268), glass + 1 px stroke, padding 5. Segments: Wallpaper, Lock screen, Home screen. Selected: 100 × 32 pill, fill `text`, label `on-primary`, Label/Small–Medium. |
| Sheet | Top y 706, radius 28, padding 20, 1 px glass-stroke, handle 40 × 4 at y 719. nav-surface over blur. |
| Title | "Midnight Lily Pond" Title/Large, y ≈ 752. |
| Meta | "Painterly · 1290 × 2796 · 4K" Body/Small muted, y ≈ 778. |
| Badge | Right-aligned with the title block. |
| Colours | "Colours" Label/Small muted + dots of 18 with a 1 px stroke, gap 8, y 803–821. |
| Download | 52 glass circle at (20, 837). |
| Main button | x 84, 308 × 52, gap 12, primary. |

Preview modes
- Wallpaper: image only. Lock screen: real device date and time, in the device locale and 12/24 h setting. Home screen: generic placeholder icons drawn by us (no third-party logos).
- The preview clock is decorative and hidden from screen readers.

Sheet, dragged up (not in Figma; described in extra-screens.md): description, tags, matching collection, "More like this" grid, Report.

Data: `GET /wallpapers/{slug}` and `/related`. Meta is `category.name · width × height`. "4K" is shown only if a dimension is ≥ 3840. The example 1290 × 2796 is **not** 4K, so the mock text would be wrong. Colour dots come from `palette`, largest share first, up to 5.

Main button by access

| Situation | Label |
| --- | --- |
| Free, member, or unlocked | Android: Set wallpaper. iOS: Save to Photos |
| Unlock tier, locked | Android: Unlock & set wallpaper. iOS: Unlock & save |
| Exclusive, no access | Get Plus |
| `downloads` has no phone size | Disabled, "Not available for phones" |

The button is a hint only; the server decides at download time. A 403 opens the unlock sheet or paywall.

States: preview from the grid shows instantly, then the 1080 px image; error + Retry; 404 → "No longer available"; offline → cached image, actions disabled with a reason; downloading → progress inside the button; saved → toast + haptic.

Ads: none in the visible sheet. `below_related` only, at least 150 dp from the buttons.
Events: `wallpaper_view` once per open; `favorite` on save; `share` after a real share.
