# 00 Welcome (node 11:225)

Reference: `design/screens/00 Welcome.png`. Box positions are exact.

| Element | Position / style |
| --- | --- |
| Background | Full-bleed wallpaper under the status bar. Fades to solid `bg` from about y 540 to y 750. |
| Page dots | x 24, y 541. Active 22 × 8 pill in primary, others 8 circles, `text` at about 13%, gap 6. |
| Headline | x 24, top ≈ 566. Display/Large. "New wallpapers" in text, "every morning" italic in primary. |
| Body | x 24, first line centred ≈ y 684. Body/Regular, muted. Text: "Hand-edited art made for your lock screen. Save favourites and get a fresh drop every day." |
| Get started | x 24, y 757, 364 × 52, primary button with glow. |
| I already have an account | Centred, y ≈ 852, text button, muted. |

Behaviour
- Shown once, on first launch. Any later launch, and any launch from a deep link, skips it.
- Get started → Home. I already have an account → Sign in (from Phase 5; hidden until then).
- No ads and no permission prompts here. The ad consent form comes later, before the first ad would load.
- The image is bundled so the screen works offline.

## Three pages (decided, Q10)
Swipeable; the dots follow. The button always finishes Welcome. Same layout on each page, with a different bundled wallpaper. Draft copy for the owner to approve in Phase 3:

| Page | Headline | Body |
| --- | --- | --- |
| 1 | New wallpapers / *every day* | Hand-edited art made for your lock screen. Save favourites and get a fresh drop every day. |
| 2 | Made for your / *lock screen* | Preview every wallpaper with the clock on top before you set it. |
| 3 | Save the ones / *you love* | Keep favourites on your phone, even offline. |

"every day" replaces "every morning" (decided, Q15).
