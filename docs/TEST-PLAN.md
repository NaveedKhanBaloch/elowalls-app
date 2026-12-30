# Test plan

Every phase adds its tests here and runs everything already listed. Status: ☐ not built, ◐ built but not on all devices, ☑ passing. Report real results only; anything not run is written as **not tested yet**.

## 1. Unit tests (Jest)

| Area | Must prove | Phase | |
| --- | --- | --- | --- |
| API client | Origin only, never a doubled `/api/v1`; error envelope; HTML or empty errors; timeout; 401, 403, 404, 409, 422, 429, 500, 503 | 1 | ☑ |
| Config | Defaults; unknown flags and placements ignored; network error never forces an update | 1 | ☑ |
| Environment | Missing preview address fails; preview never uses production | 1 | ☑ |
| Storage | Read, write, remove, corrupted data; file store → MMKV migration keeps data | 1, 4 | ◐ |
| Device ID | 22–128 allowed characters; stable; separate per environment | 1 | ☑ |
| Links | Every route in PLAN.md; `src` and `p` kept; wrong host, extra segments, encoded tricks and loops rejected | 3 | ☐ |
| Image choice | Smallest sufficient candidate; malformed `srcSet` falls back | 3 | ☐ |
| Paging | Stops at the last page; removes duplicates | 3 | ☐ |
| Favourites | Queue, undo, 500-per-batch, 1,000 limit, failure keeps data | 3, 5 | ☐ |
| Events | Only the three accepted names; batches ≤ 50; no personal data; accepted batches never resent | 3 | ☐ |
| Unlock expiry | 30-day default, server date wins, exact boundary, wrong phone clock | 3 | ☐ |
| Entitlements | Free / Unlock / Exclusive × guest, free, Plus, Lifetime, pack, grace, cancelled, expired, revoked, future start | 3, 6 | ☐ |
| Ad rules | Every rule in section 6 | 6 | ☐ |

## 2. Component tests (RNTL)
- Every component and variant, with role, label and state.
- Every screen in every state: loading, empty, error, offline, locked, unlocked, Plus, plus the extras in PLAN.md section 6.
- Text at 130%; reduced motion.

## 3. Contract tests
- `pnpm test:contract` calls staging GET endpoints and validates against `openapi.json` and the zod schemas. Read-only.
- Runs in CI on each PR and nightly. A mismatch fails CI. Staging being unreachable is reported separately, not as a pass.
- Staging access comes from a GitHub Actions secret. PRs from forks do not receive it.

## 4. Mocked API cases (MSW)
Slow network, dropped connection, 500, HTML error page, expired session, 429, empty lists, last page, unknown tier or section, null placeholder, withdrawn wallpaper, expired download link, each unlock result.

## 5. End-to-end (Maestro)

| Flow | Android | iOS | Phase |
| --- | --- | --- | --- |
| First launch | ☐ | ☐ | 4 |
| Home → detail → download | ☐ | ☐ | 4 |
| Set wallpaper: home, lock, both | ☐ | n/a | 4 |
| Save to Photos + guide | n/a | ☐ | 4 |
| Search and filters | ☐ | ☐ | 4 |
| Favourites while offline | ☐ | ☐ | 4 |
| Deep link opens the right screen, app closed and open | ☐ | ☐ | 4 |
| Sign up, sign in, sign out, delete | ☐ | ☐ | 5 |
| Ad consent accepted and refused | ☐ | ☐ | 6 |
| Rewarded unlock (test ad) | ☐ | ☐ | 6 |
| Purchase and restore (sandbox) | ☐ | ☐ | 6 |
| Force update | ☐ | ☐ | 7 |
| Push opens the right wallpaper | ☐ | ☐ | 7 |

Store purchase sheets, Google/Apple sign-in pages and real push delivery are not fully automatable. Those steps are also on the manual checklist.

## 6. Ad rules
Each is a unit test and a manual check. No ad on Welcome, paywall, unlock sheet, set-wallpaper or force update. None within 150 dp of Download or Set. None for Plus or Lifetime, including straight after purchase. None before consent. None when consent, access or config is unknown. None above the fold on detail. At most three per screen. Test ad units in every build until the owner approves live ones.

## 7. Devices

| Slot | Requirement | Device |
| --- | --- | --- |
| Low-end Android | 2–3 GB RAM, real phone | to be chosen (Q19) |
| Main Android | Owner's daily test phone | **Infinix Note 12 (X670), Android 13** |
| Recent Android | Latest version | to be chosen (Q19); emulator until then |
| iPhone | iOS 17 or later | to be chosen (Q19) |
| Android emulators | Android 10 and latest; 5.5" and large | needs Android Studio |
| iOS simulators | Smallest and largest supported iPhone | needs Xcode |

## 8. Performance budgets
Measured on release builds, on real phones, median of 5 runs.

| Budget | How |
| --- | --- |
| Cold start under 2.5 s, mid-range Android | `adb shell am start -W` + screen recording to first content |
| Home scroll at 60 fps, no blank tiles | Android frame stats, Xcode Instruments |
| Memory stable after 300 wallpapers | Before and after a scripted scroll, repeated 3 times |
| Placeholder instant, detail image within 1 s on 4G | Throttled network, timed from tap |
| Android download under 40 MB | Play Console / bundletool size for one device |

## 9. Accessibility
TalkBack and VoiceOver through browse, save, set/save, unlock, sign-in, purchase and deletion. Focus moves into sheets and returns. Contrast at least 4.5:1 for text and 3:1 for controls, including text over images. Text at 130%. Touch areas 48 dp / 44 pt.

## 10. Security and privacy
- Scan the built app for secrets, staging addresses and test values.
- Session only in secure storage; gone after sign-out.
- HTTPS only outside development.
- No email, name, device ID, session or signed URL in logs, Sentry or events.
- Device ID and session never sent to the file host (checked with a network proxy).
- Dashboard (`/admin`) operations are not included in the app's API types.

## 11. Before every release
- [ ] Full Maestro suite on both platforms
- [ ] Manual checklist on real phones: install, update from the previous version, offline start, set/save, purchase, restore, sign-in, delete, push, deep link
- [ ] Production config points at production: API address, ad mode, Sentry environment, RevenueCat keys
- [ ] Bundle scan clean; `/dev/components` unreachable
- [ ] Every paywall and store-listing claim is true in this build
- [ ] Privacy and Data safety answers match the libraries in this build
- [ ] Live catalogue has content in every tier

## 12. Component gallery on a phone (Phase 2)

Run `pnpm start`, open Profile and tap the version seven times.

- [ ] Looks like `design/screens/`: colours, fonts, spacing, glow
- [ ] Nav and back button blur the content that scrolls behind them (Android 12+), without stutter
- [ ] Sheet opens, drags closed, closes with the back button and by tapping outside; the long sheet scrolls; opening it again quickly works
- [ ] Toast shows above the nav, Undo works, it disappears after about 4 seconds
- [ ] Heart, preview switch and toast vibrate lightly
- [ ] Largest font size in the phone's settings: nothing cut off
- [ ] "Remove animations" on: skeletons stay still
- [ ] TalkBack: every button has a name, the heart is separate from the tile, focus moves into the sheet and back

## Results log

| Date | Phase | What ran | Devices | Result | Not tested |
| --- | --- | --- | --- | --- | --- |
| 2026-12-30 | 0 | Planning only; public live API and store/library docs checked | none | n/a | everything |
| 2026-12-30 | 1 | Types, lint, format, API types; 84 Jest tests; 5 script tests; production JavaScript for Android and iOS built and scanned; Expo Go manifest and bundle served over the local network; expo-doctor 20/20 | none (Mac only) | Pass | Any emulator or simulator; fonts and colours as drawn on screen; real file storage; offline restart; Sentry (no DSN yet); `api:sync` against staging |
| 2026-12-30 | 1 | Owner opened the app in Expo Go | Infinix Note 12 (Android 13) | "Working fine" | Offline restart on the phone |
| 2026-12-30 | 2 | Types, lint, format, API types; 167 Jest tests; 5 script tests; production JavaScript for Android and iOS built and scanned, gallery not in it; Android development bundle; expo-doctor 20/20; gallery rendered in Chrome from a temporary web build at 412 dp, and at 360 dp with 130% text, and compared with the designs by eye | none (Mac only) | Pass. Found and fixed at 130%: cut-off preview switch, shrinking icons, field buttons outside the field | Everything in section 12: any phone, emulator or simulator; real blur; vibration; screen readers |
