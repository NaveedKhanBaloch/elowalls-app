start # 04 Plus paywall (node 11:156)

Reference: `design/screens/04 Plus paywall.png`. Box positions are exact.

| Element | Position / style |
| --- | --- |
| Hero | Ribbon artwork, top ≈ 370, fading into bg. |
| Back | IconButton 44 at (20, 48). |
| Tag | "ELOWALLS PLUS" with crown, accent pill, 157 × 28 at (20, 210). |
| Headline | Display/Large at x 20, y ≈ 256. "Every wallpaper." / italic accent "No ads." |
| Benefits | Four rows, 32 apart from y ≈ 377. Tick mark + Body/Regular at x 45. |
| Plan cards | x 20, width 372, 72 high (selected: 74), gap 10, radius 20, `surface` + 1 px border. y: 502, 586, 668. Radio 20, starting 17 from the card edge. |
| Selected plan | 2 px primary border, primary-soft over `bg`, filled radio. |
| Plan text | Title/Small name, Body/Small muted detail, Title/Small price at right. "Best value" is a small primary pill. |
| Main button | y 758, 372 × 52, primary + glow. |
| Terms line | Body/Small muted, centred, y ≈ 837. |
| Links | Restore purchases · Terms · Privacy. Label/Small, y ≈ 871, each with a 48 touch area. |

Tick marks are 14 × 22 in the design (squashed 22 circles). We build 22 circles (decided, Q12).

The layout fills 917 dp exactly. On shorter phones or with larger text the hero shrinks first, then the page scrolls. The main button and terms line stay together.

| Selected plan | Button | Terms line |
| --- | --- | --- |
| Yearly, trial eligible | Start 3-day free trial | Then {price} a year. Cancel anytime in {Google Play / the App Store}. |
| Yearly, not eligible | Subscribe yearly | {price} a year, renews automatically. Cancel anytime in … |
| Monthly | Subscribe monthly | {price} a month, renews automatically. Cancel anytime in … |
| Lifetime | Buy lifetime | One payment. No subscription. |

Prices, the per-month figure and trial eligibility come from the store through RevenueCat, localised. Phase 3 shows the sample prices from `monetization/model.md` with buying disabled, in non-production builds only.

States: loading plans (skeleton cards), store unavailable + Retry, purchasing, pending payment, cancelled (silent), failed, already a member (shows the plan + Manage subscription), restored, nothing to restore.

Benefits at launch (decided, Q9). The Figma lines about early access, live wallpapers, 4K originals and matching sets are not backed by the API, and stores reject claims an app does not deliver:
1. Every exclusive wallpaper
2. No ads, anywhere in the app
3. Every new drop included
4. Full-resolution downloads

"24 hours early" can be added once the server's drop rule is confirmed.

No ads on this screen, ever.
