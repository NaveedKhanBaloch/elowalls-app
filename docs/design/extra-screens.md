# Screens that are not in Figma

Proposals built only from the components in README.md. Shared rules: page glow at the top, 20 margins, Display/Medium title, 44 back button on pushed screens, 48 minimum touch areas, bottom padding that clears the nav (tabs) or the gesture bar (pushed screens).

## Tabs

### Drops (nav tab)
Title "Drops". Opens the latest published drop: date as an overline, count, then the tile grid. Previous / Next day buttons use `previous` and `next` from `GET /drops/{date}`. The starting date is `todays_drop.date` from Home, not the phone's date, because drop days follow the server's time zone. If Home has no drop: "The first drop is on its way".
States: loading, empty, day not found (404), error, offline.

### Saved (nav tab; "Favorites" in the brief)
Title "Saved" + count. Tile grid with filled hearts, newest first. Works fully offline. Removing one shows a toast with Undo. Signed out: a quiet card at the bottom, "Sign in to keep these on all your devices". Withdrawn wallpapers are hidden, not deleted.
Empty: heart icon, "Nothing saved yet", button "Explore wallpapers".

### Profile (nav tab; Settings/Account)
1. Account card. Guest: "Sign in". Signed in: name and email.
2. Plus card. Guest or free: "Go Plus". Member: plan, renewal or end date, Manage subscription. Grace: billing warning.
3. Rows: Downloads, Notifications, How to set a wallpaper, Privacy choices (reopens the ad consent form), Restore purchases, Help and report a problem, Terms, Privacy policy.
4. Signed in only: Sign out, Delete account (danger colour).
5. App version. Seven taps open `/dev/components` in non-production builds only.

Rows are 56 high, `surface` groups with radius 20.

## Browse

### Search
Search field on top, autofocused, with Clear. Before typing: recent searches (on device, clearable) + colour dots + category chips. Typing waits 300 ms, 1–100 characters. Results: count + grid.
Filter sheet: Sort (Newest, Trending, Popular), Type (Free, Unlock, Plus), Colour, Category. Buttons: Show results, Reset. Active filters show as removable chips.
No results: "Nothing for '{q}'" + suggestions.

### Category, Colour
Hero 220 high (first wallpaper + tile scrim) with name and count, sort chips, grid with infinite scroll. The title collapses into the header on scroll. Ads: `listing_grid`.

### Categories (See all)
Two-column CollectionCards.

### Collection / Pack
Hero as above + description. Overline "COLLECTION" or "PACK". Pack not owned: a purchase bar with the store price, or "Included with Plus" for members. Pack buying is Phase 6; before that the bar is hidden.

### Detail sheet, expanded
Dragging the detail sheet up reveals: description, tag chips (→ search), "Part of {collection}", "More like this" grid, Report this wallpaper.

## Set, save, download

### Size picker (sheet)
Only sizes in `downloads`, each with label, dimensions and file size. The best match for the phone is preselected and marked "Best for your phone".

### Set wallpaper (Android, full screen)
The authorised file at full screen; drag and pinch to position inside a phone-shaped frame. Lock/Home preview switch. Target: Home, Lock, Both. Button "Set wallpaper". Success: haptic + "Wallpaper set". If the device forbids changes, explain and offer Save instead. No ads here.

### Save and guide (iOS)
After saving: "Saved to Photos" + three illustrated steps (open it in Photos → Share → Use as Wallpaper) + "Open Photos". It never claims that the app sets the wallpaper itself.

### Downloads
Files saved on this phone (thumbnail, title, size, date): Set again, Share, Remove from list. Signed in: a second section, "On your account", from `GET /me/downloads`.
Empty: "Your downloads will show up here".

## Permission explainers
Short sheet before the system prompt: icon, one-sentence reason, Continue, Not now.

| Permission | When | Reason text |
| --- | --- | --- |
| Photos, add only (iOS) | First save | "Allow Elowalls to add this wallpaper to your Photos." |
| Notifications | After the second save/set, or the bell | "Get a note when a new drop is out." |
| Tracking (iOS) | After ad consent, before the first ad | System prompt with our purpose text. No reward for agreeing, no pre-prompt that steers the choice. |

If denied earlier, the sheet offers Open Settings. Android 10+ needs no permission to save a new image to the gallery.

## Account

### Sign in / Create account
Apple (iOS) and Google buttons, "or", email + password. Create account adds name; password at least 12 characters, with show/hide. Links: Terms, Privacy. Errors sit beside their field. Forgot password appears only once B3 is done.

### Delete account
Explains what is removed, and that a store subscription must be cancelled in the store (with a link). Confirms identity, then a final danger button.

## System

- **Force update:** full screen, `updateMessage` or "Please update Elowalls to keep going.", button to the store. No way past it. Shown only on a valid config response, never on a network error.
- **Unavailable:** for removed content or bad links. "This wallpaper is no longer available" + Go to Home.
- **Offline banner:** slim bar under the status bar. "You're offline. Showing saved content."
- **Report:** reason, details (required), optional email, Send. 5 per hour limit is handled with a clear message.
- **Toast:** nav-surface pill above the nav, 4 s, announced by screen readers.
- **Skeleton:** `surface` ↔ `surface-2` pulse; static when reduced motion is on.
- **`/dev/components`:** every component in every variant. Not included in production.
