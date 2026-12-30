# Backend requests

What the app needs from the website repo. The app never fakes these. "Proposed" shapes are suggestions. Items marked † are already in `app-handoff/backend-todo.md`.

| # | Request | Blocks |
| --- | --- | --- |
| B1 | Staging the app can reach | Phase 3 on phones, contract CI |
| B2 | Better Auth Expo plugin, Google + Apple † | Phase 5 |
| B3 | Account deletion without a password, password reset, web deletion page | Phase 5, both releases |
| B4 | Merge device favourites and unlocks † | Phase 5 |
| B5 | Verified rewarded unlock † | Phase 6 |
| B6 | Config: iOS, ads, drop times † | Phases 6–7 |
| B7 | RevenueCat webhook + entitlements † | Phase 6 |
| B8 | More fields on cards and categories | Design match, Phase 3 |
| B9 | Drop name | Design match, Phase 3 |
| B10 | Download link as JSON | Phase 4 |
| B11 | Push device registration † | Phase 7 |
| B12 | Link association files † | Phases 4 and 9–10 |
| B13 | Publish openapi.json † | Contract CI, `api:sync` |
| B14 | Missing app design tokens | Nice to have |
| B15 | Unlock status for detail screens † | Phase 6 |
| B16 | More event names † | Phase 7 |

## B1. Staging the app can reach
**Why:** staging is behind HTTP Basic auth. The shared password cannot go inside an app, so preview builds cannot call staging.
**Proposed:** exempt `/api/v1/*`, `/api/auth/*` and `/.well-known/*` from the gate, and keep it on web pages. Rate limits still apply.
**Also:** published staging wallpapers with real images in all three tiers, plus at least two categories, one collection and one pack. The default seed creates records, not images.

## B2. Sign-in from the app
**Why:** auth.md says no native sign-in is supported yet.
**Proposed:** the official `@better-auth/expo` server plugin, with the app scheme in `trustedOrigins`, Google native return, and Apple as a provider.
**Simplification worth considering:** backend-todo.md plans custom bearer tokens with refresh rotation. The [official Expo integration](https://better-auth.com/docs/integrations/expo) keeps the existing session cookie in secure storage and sends it as a `Cookie` header, so `/me`, unlock and download could keep using `getSession` unchanged. It also avoids the clash between a bearer header and staging Basic auth.

## B3. Deletion and password reset
**Why:** `DELETE /me` requires a password, so people who joined with Google or Apple could not delete their account. Apple and Google both require deletion inside the app. [Google Play](https://support.google.com/googleplay/android-developer/answer/13327111) also requires a web link where deletion can be requested.
**Proposed:** accept `{ "password": "…" }` or a recent sign-in. Apple users also need their Apple token revoked. Add a public deletion page and a working password reset email.

## B4. Merge after sign-in
**Proposed:** `POST /api/v1/me/merge` with `X-Device-Id` → `{ "data": { "favoriteIds": [], "unlocks": [{ "wallpaperId": "", "expiresAt": "" }] } }`. Safe to repeat. Must not leak one person's items on a shared phone.
**Until then:** favourites merge with the existing `PUT /me/favorites`. Unlocks cannot be merged by the app.

## B5. Verified rewarded unlock
**Why:** the Unlock sheet promises "watch a video, get 30 days". The app saying "I watched it" is not proof.
**Proposed:** `POST /wallpapers/{id}/unlock` with `{ "method": "rewarded_ad" }` → `202 { "data": { "status": "rewarded_ad", "sessionId": "", "expiresIn": 600 } }`. The app passes `sessionId` to AdMob as custom data, AdMob calls a server callback which is signature-checked and used once, and the app polls until `unlocked`.

## B6. Config
**Proposed additions:** `ios: { minimumVersion, updateMessage, appStoreUrl }`, `ads: { enabled, gridEveryN, maxPerScreen, rewardedEnabled }` per platform, `drops: { times, timeZone }`, and a placement for the Explore sponsor card (`explore_sponsor`) with a public sponsor payload if you want partner cards.
**Why:** the brief says all ad switches and frequencies come from config; today only three placement names exist.

## B7. Purchases
**Proposed:** RevenueCat webhook as in backend-todo.md, and `GET /api/v1/me/entitlements` → `{ "data": { "member": true, "plus": true, "lifetime": false, "memberUntil": "", "inGrace": false, "packs": ["collection-uuid"], "adsSuppressed": true } }`. This mirrors `Access` in `shared/schemas/entitlements.ts`.
**Decide:** can a guest buy? Recommended: yes, tied to the device and moved on sign-in, because Apple objects to forced accounts for purchases that do not need one.

## B8. Card and category fields
**Cards:** add `category: { name, slug } | null`, and `width`/`height` of the best phone size. The tile design shows "Space · 4K".
**Categories:** add `count` and `cover` (same shape as `picture`). Saves one request per category on Explore.
**ThumbHash:** the current PNG placeholder is fine; a raw `thumbhash` string would be smaller. Not urgent.

## B9. Drop name
The design shows a named drop ("Blue Hour · 6 new wallpapers"). Add optional `name` and `count` to the `todays_drop` section and to `GET /drops/{date}`.

## B10. Download link as JSON
**Why:** the 302 must be followed without sending the device ID or session to the file host. Native networking follows redirects by itself, and whether it drops custom headers differs between platforms.
**Proposed:** with `Accept: application/json`, return `200 { "data": { "url": "", "expiresAt": "" } }`. Default behaviour stays the same for the website.
**Possibly not needed:** Expo SDK 58's `fetch` has a manual redirect option, so the app may be able to read the 302 itself. Phase 4 starts by testing on both platforms exactly what is sent to the redirect host. Hold this request until then.

## B11. Push
`POST` and `DELETE /api/v1/devices` as in backend-todo.md, plus the daily-drop sender. The payload needs a path such as `/w/{slug}` or `/drops/{date}`.

## B12. Link files
Checked 2026-12-30: `assetlinks.json` on elowalls.com returns `[]`, and `apple-app-site-association` returns 404. Both need the final package name / bundle ID and signing details; the app side will supply them.

## B13. OpenAPI
Checked 2026-12-30: `https://elowalls.com/api/v1/openapi.json` returns 404. `pnpm api:sync` uses the checked-in snapshot until it is published.

## B14. Design tokens
Add to `app.colors`: `glass #17363B99`, `glass-stroke #EAF4F224`, `nav-surface #10292DE0`, `scrim #0A1F2294`, `primary-soft #6FE3D129`, `on-accent #2A1C05`. The type scale, spacing and radius are in `docs/design/README.md`.

## B15. Unlock status
Detail is public and does not say whether this person already unlocked it. Add `GET /api/v1/me/unlocks` → `[{ "wallpaperId": "", "expiresAt": "" }]`, for session or device.

## B16. Events
Wanted: `app_install`, `wallpaper_set` (home / lock / both), `wallpaper_saved`, `push_open`, `reward_completed`, `paywall_view`. Only `wallpaper_view`, `share` and `favorite` are sent until then.
