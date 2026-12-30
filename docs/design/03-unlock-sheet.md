# 03 Unlock sheet (node 10:165)

Reference: `design/screens/03 Unlock sheet.png`. Box positions are exact.

| Element | Position / style |
| --- | --- |
| Backdrop | Detail screen dimmed about 55% with bg. |
| Sheet | Top y 369, radius 32, solid `surface`, handle 40 × 4 at y 381. |
| Thumbnail | 88 × 156, radius 16, centred, y 417. Lock mark in primary at its centre. |
| Title | "Unlock this wallpaper" Display/Medium, centred, y ≈ 603. |
| Body | Body/Regular muted, centred, two lines. "Watch one short video and it's yours to download for 30 days, in every size." |
| Watch a short video | x 24, y 705, 364 × 52, primary + glow. |
| Go Plus · no ads, everything unlocked | y 769, 52 high, accent. |
| Not now | Text button, y ≈ 860. |

The lock mark is 20 × 40 in the design, which looks like a squashed 40 circle. We build a 40 circle (decided, Q12).

Flow: opening the sheet makes no request. The first button calls `POST /wallpapers/{uuid}/unlock`.

| API result | What the sheet shows |
| --- | --- |
| `member`, `unlocked` | Success, then continues to set/save |
| `needs_sign_in` | "Sign in to unlock for free" → Sign in → returns here |
| `quota_reached` | "You've used today's {quota} free unlocks", with reset time in local time |
| `sponsor` (202) | Partner card with countdown, then POST again with `sessionId` |
| `too_early` | Keep counting with `secondsLeft` |
| 409 | Session expired, start again |
| 429 | Wait and retry message |
| 404 | Not available |

**Conflict:** the design promises an unlock by watching a video, but the API cannot verify an AdMob reward yet (B5). Until it can, "Watch a short video" is not shown and the first button follows the API result above. "30 days" is configurable on the server (1–365), so the real `expiresAt` is shown after unlocking.

No banner or native ads on this sheet. The rewarded ad opens only from the button.
