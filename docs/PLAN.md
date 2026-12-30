# Elowalls app plan

## 1. What shapes this plan

1. **The backend is ready for browsing, not for accounts, purchases, rewarded ads or push.** Phases 1–4 can go ahead. Phases 5, 6 and 7 each wait on website work (section 9).
2. **Staging is password-gated**, and the password cannot go in an app. This must be solved before Phase 3 (Q6, B1).
3. **The live catalogue is empty** (checked 2026-12-30). Real-data screens need staging content (Q7).
4. **The design is fully measured.** Home comes from Figma, the other five screens from the owner's 2x exports in `design/screens/`.
5. **Apple's [guideline 4.3](https://developer.apple.com/app-store/review/guidelines/) names wallpaper apps** and accepts new ones only if they offer "a meaningfully different or improved experience". "Matching home + lock sets" is one of our arguments, but the API has no such data yet; it can start as a collection type.

## 2. Versions

Checked 2026-12-30. The Expo SDK decides native versions, so some are slightly behind npm's latest. The lockfile is the final record.

| Package | Version | Note |
| --- | --- | --- |
| expo | 58.1.5 | Latest stable. SDK 59 is still `next`. Needs Xcode 26.4+. We need Node 22.18+ because `app.config.ts` imports TypeScript files |
| react-native / react | 0.88.2 / 19.3.0 | Set by SDK 58 |
| expo-router | ~58.1.2 | |
| TypeScript | ~6.0.3 | Expo's template version. Latest is 7.1.2, not used: the type generator fails with 7 |
| nativewind / tailwindcss | 4.2.7 / 3.4.19 | v5 is a release candidate. v4's engine requires Tailwind 3, not 4 |
| react-native-reanimated / worklets | 4.7.1 / 0.13.3 | SDK 58 |
| react-native-gesture-handler | ~3.3.0 | SDK 58 |
| @gorhom/bottom-sheet | 5.2.14 | Opens and closes with Gesture Handler 3 in a browser render; not yet proven on a phone. Open bug: `present()` is ignored while the sheet is closing, so `Sheet` waits and opens again |
| @shopify/flash-list | ~2.3.3 | SDK 58 |
| expo-image / expo-blur / expo-font | ~58.0.19 / ~58.0.7 / ~58.0.12 | |
| expo-linear-gradient / expo-haptics / react-native-svg | ~58.0.4 / ~58.0.8 / 15.16.0 | SDK 58 (QUESTIONS.md, Q4) |
| openapi-typescript / openapi-fetch | 7.13.0 / 0.17.0 | Generator declares TypeScript 5; works with 6.0.3, allowed in pnpm-workspace.yaml |
| zod | 4.6.7 | Same as the handoff |
| @tanstack/react-query | 5.109.0 | |
| react-native-mmkv + nitro-modules | 4.3.2 + 0.37.2 | Phase 4; needs a development build |
| expo-secure-store / expo-file-system / expo-media-library | ~58.0.4 / ~58.0.18 / ~58.0.15 | |
| better-auth / @better-auth/expo | 1.7.32 | Website runs 1.7.30; match versions in Phase 5 |
| expo-apple-authentication | ~58.0.3 | |
| react-native-purchases | 12.5.2 | |
| react-native-google-mobile-ads | 17.6.1 | |
| expo-tracking-transparency / expo-notifications | ~58.1.0 / ~58.1.12 | |
| @sentry/react-native | ~8.28.1 | SDK 58 |
| jest / jest-expo / @testing-library/react-native | 30.5.2 / 58.0.18 / 14.2.0 | |
| msw | 3.0.13 | |
| eslint / eslint-config-expo / prettier | 9.39.5 / 58.0.4 / 3.10.3 | Two of Expo's ESLint plugins do not support 10 yet |
| eas-cli | 28.5.0 | Phase 4 |

This Mac: Node 26.15, pnpm 12.29 and gh are present. Android Studio is installed without its SDK, Xcode is installed but its licence is not accepted, and Maestro is missing (Q18).

## 3. Folders

```
app-handoff/            read-only contract from the website
design/screens/         owner's exports
docs/                   this plan, design notes, tests, questions, requests
src/
  app/                  routes (section 4)
  components/ui/        design system
  components/wallpaper/ tile, grid, featured card, previews
  features/             home, explore, search, detail, unlock, plus, saved, drops, profile, auth
  api/                  generated types, client, query keys, hooks, zod parsing
  config/               environment rules
  lib/                  storage, device-id, links, analytics, entitlements, ads, config, downloads, sentry
  theme/                tokens.ts (handoff + Figma additions)
  test/                 MSW handlers, fixtures, render helpers
modules/wallpaper-manager/  Kotlin module (Phase 4)
e2e/                    Maestro flows
api-spec/openapi.json   synced API description, without dashboard paths
scripts/                api-sync, contract check, bundle secret scan
app.config.ts  eas.json  tailwind.config.js  .env.example
```

## 4. Navigation

Links are accepted only from `elowalls.com` and `www.elowalls.com` (plus the staging host in preview builds) and the `elowalls://` scheme. `src` and `p` are kept for events and downloads.

| Route | Screen | Web link |
| --- | --- | --- |
| `/welcome` | Welcome, first launch only | |
| `/(tabs)/` | Home | `/` |
| `/(tabs)/explore` | Explore | |
| `/(tabs)/drops` | Drops | |
| `/(tabs)/saved` | Saved | |
| `/(tabs)/profile` | Profile and settings | |
| `/w/[slug]` | Wallpaper detail, with Unlock and Size sheets | `/w/{slug}` |
| `/c/[slug]` | Category | `/c/{slug}` |
| `/collections/[slug]` | Collection or pack | `/collections/{slug}` |
| `/s/[code]` | Resolves a short link once, then replaces itself | `/s/{code}` |
| `/search` | Search and filters | |
| `/color/[slug]`, `/categories` | Listings | |
| `/drop/[date]` | One drop day | app scheme and push only |
| `/set/[id]` | Position and set (Android) | |
| `/guide` | How to set a wallpaper | |
| `/plus` | Paywall (modal) | |
| `/downloads` | Downloads | |
| `/sign-in`, `/sign-up`, `/account/delete` | Account | |
| `/report/[id]` | Report | |
| `/update` | Force update; replaces everything | |
| `/unavailable` | Bad or removed link | |
| `/dev/components` | Component gallery; not in production | |

Launch order: load fonts and storage → config check → force update if required → deep link if present → Welcome if first launch → Home. A slow or failed config request never blocks launch.
Unsupported web paths open in the browser, with a guard against loops.

## 5. Data flow

```
/api/v1 ─ openapi-fetch client ─ zod parse of `data` ─ TanStack Query ─ screens
            │ X-Device-Id, X-Device-Platform     │
            │ session cookie (Phase 5)           └─ persisted: Home, lists, viewed detail, config
            └─ 15 s timeout, typed errors (non-JSON safe)

storage (one interface)   favourites, pending sync, unlock hints, preferences, recent searches, device ID
expo-secure-store         session, storage encryption key
```

- **Cache keys** start with environment and identity. Sign-out clears everything belonging to the account.
- **Freshness:** lists 30 s then background refresh, matching the server; detail 5 min; config on launch and on return to the app after 15 min.
- **Retries:** reads only, twice, with backoff and jitter; never for 4xx, except 429 which waits. No automatic retry for unlock, download, purchase or deletion.
- **Storage before MMKV:** MMKV does not run in Expo Go. Phases 1–3 use a small JSON store on expo-file-system, which is already in the stack. Phase 4 switches the implementation and migrates once.
- **Favourites:** saved locally first, then queued to the API. The server list wins after a successful sync, except for unsent changes. Limit 1,000.
- **Paging:** page numbers, stop at `totalPages`, remove duplicates by id because new items shift pages.
- **Images:** choose the smallest `srcSet` candidate that covers the display size; WebP `src` as fallback; `placeholder` is a PNG data URI.
- **Downloads:** the request carries identity only to our own origin. Expo's `fetch` accepts `redirect: "manual"`, which may solve B10 inside the app; Phase 4 begins by proving it on both platforms.

## 6. State for each screen

Every screen also has: loading skeleton, error + Retry, and offline.

| Screen | Server data | Local data | Extra states |
| --- | --- | --- | --- |
| Welcome | none | seen flag | |
| Home | home, wallpapers | favourites, chip | empty catalogue, stale + offline |
| Explore | colors, categories, collections | | each section separate |
| Search | search | recent searches, filters | before typing, no results |
| Category, Colour, Collection | wallpapers, collection | favourites, sort | empty, not found |
| Drops | drops/{date} | | no drop, day not found |
| Detail | detail, related | favourite, unlock hint, preview mode | free, locked, unlocked, Plus, exclusive, removed, no phone size |
| Unlock sheet | unlock | | one per API result (03-unlock-sheet.md) |
| Set / Save | download | crop position | downloading, permission denied, not allowed, no space, done |
| Paywall | RevenueCat | selected plan | not eligible, pending, failed, member, restored |
| Saved | me/favorites, wallpapers?ids | favourites | empty, sync pending |
| Downloads | me/downloads | local list | empty, file missing |
| Profile | me, entitlements | preferences | guest, free, member, grace |
| Sign in / up | auth | | field errors, rate limited, cancelled |

## 7. Components

| Figma | App component | Variants |
| --- | --- | --- |
| Chip | `Chip` | default, selected |
| Badge | `Badge` | free, unlock, plus |
| Button | `Button` | primary, accent, text, danger; loading, disabled |
| IconButton | `IconButton` | 44, 36; glass, active; all icons |
| StatusBar | system bar | not built |
| BottomNav | `BottomNav` (custom tab bar) | 5 items |
| WallpaperTile | `WallpaperTile` | tier, saved, with/without meta |
| FeaturedCard | `FeaturedCard` | drop, collection, pack |
| CollectionCard | `CollectionCard` | category, collection |
| Not in Figma | `GlassSurface`, `Text`, `Icon`, `Sheet`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`, `OfflineBanner`, `SearchField`, `SegmentedControl`, `ColorDot`, `PlanCard`, `ListRow`, `TextField`, `SectionHeader`, `WallpaperGrid` | |

How they work together:

- `ui/` holds general parts, `wallpaper/` the picture cards and the grid. Screens pass plain values, not API objects.
- **Glass:** `<Glass blur>` blurs only inside a `BlurScope` (or the tab layout), because Android has to be told which view to blur. Without one, on Android 11 and older, or with "reduce transparency", it is a plain colour. Never use `blur` inside a scrolling list.
- **Text** sizes are limited to 130%. The bottom nav lowers that limit on narrow phones so that five labels fit.
- **Sheet** is controlled by `open` and `onClose`. The detail screen's always-visible sheet is built in Phase 3.
- **Gallery:** `/dev/components`, seven taps on the version in Profile. `metro.config.js` leaves it out of production builds, and `pnpm bundle:check` fails if it is there. `pnpm start:live` uses production settings, so it has no gallery.

## 8. Phases

Common exit criteria for every phase: typecheck, lint, format and tests pass locally and in CI; checked on Android and iOS, or listed as "not tested yet"; test plan updated; branch and PR; owner approval.

### Phase 1: Foundation
**Tasks:** Expo app with strict TypeScript; Expo Router shell with the five tabs; NativeWind on our tokens; fonts; `app.config.ts` with `APP_ENV`, which fails the build if the preview address is missing (no fallback to production); `api:sync` (validates OpenAPI 3.1, writes atomically, refuses HTML or login responses, falls back to the snapshot); typed client + zod; Query with persistence; storage interface; device ID; Sentry with scrubbing; ESLint, Prettier, Jest, RNTL, MSW; GitHub Actions.
**Tests:** client errors and non-JSON, config parsing, environment mapping, storage, device ID, token contrast.
**Exit:** opens on the owner's Infinix Note 12 (Android 13) in Expo Go and shows a live response from `/config`; `.env.local` ignored.

### Phase 2: Design system
**Tasks:** every component in section 7 and `/dev/components`; blur approach proven on Android; bottom sheet proven with Gesture Handler 3.
**Tests:** each variant, labels, roles, 130% text, reduced motion.
**Exit:** side-by-side comparison with `design/screens/` approved.

### Phase 3: Screens with real data
**Tasks:** all browsing screens; favourites on device; offline; deep-link parsing; three event types in batches; paywall UI with buying disabled; unlock sheet driven by real API results.
**Tests:** every state in section 6; link parsing; contract tests against staging; favourites queue.
**Exit:** full browse flow on staging, including airplane mode.

### Phase 4: Development builds and device features
**Tasks:** redirect header check first; EAS development builds; MMKV + migration; downloads with progress, checks and cleanup; Kotlin module (home, lock, both, crop, "not allowed" handling); iOS save + guide; permission explainers; Maestro set-up; verified links.
**Tests:** Android 10 to latest, iOS 17+; denied and "limited" permissions; low storage; interrupted download; expired link.
**Exit:** wallpaper set on a real Android phone; saved to Photos on iOS.

### Phase 5: Accounts
**Tasks:** Better Auth with email, Google and Apple; secure storage; merge; sign-out; account deletion.
**Tests:** expired session, two accounts on one phone, cancelled sign-in, merge interrupted, deletion for each sign-in type.
**Exit:** favourites follow an account between two devices.

### Phase 6: Monetisation
**Tasks:** RevenueCat products and paywall; restore; entitlements; Google consent form and iOS tracking prompt; native, banner and rewarded test ads; ad rules in one tested function; rewarded unlock.
**Tests:** tier × membership table; every ad rule; purchase, pending, refund, grace, restore; consent refused.
**Exit:** sandbox purchase and restore on both platforms; a member sees no ads anywhere.

### Phase 7: Engagement
**Tasks:** push with a well-timed prompt; drop notifications; feature flags; force update; rating prompt after a success, never after an error; share links with attribution.
**Tests:** notification opens the right screen from closed, background and open; flags unknown or missing; force update never triggered by an error.
**Exit:** a staging drop notification opens its wallpaper on both platforms.

### Phase 8: Hardening
**Tasks:** full test plan; budgets; screen-reader pass; bundle secret scan; crash and size work; app icon drafts.
**Exit:** all budgets met on real devices or exceptions accepted by the owner.

### Phase 9: Android release
**Tasks:** production build; internal then closed test; listing, screenshots, feature graphic; Data safety draft; deletion link.
**Exit:** owner approves submission. Allow for the closed-test period (Q17).

### Phase 10: iOS release
**Tasks:** TestFlight; screenshots; privacy label draft; review notes explaining what makes the app more than a gallery.
**Exit:** owner approves submission.

## 9. Backend dependencies

"Section" is the heading in `app-handoff/backend-todo.md`; B-numbers are in BACKEND-REQUESTS.md.

| Phase | Needs from the website | Section | If it is late |
| --- | --- | --- | --- |
| 1 | Published openapi.json (B13) | Before authenticated previews | Use the snapshot |
| 2 | Nothing | | |
| 3 | Reachable staging with content (B1); fields and drop name (B8, B9); native image candidates | New / Before release | Mac proxy in Expo Go; simpler tile text |
| 4 | JSON download link (B10); association files (B12); private-file checks on both platforms | New / Before release | **May block** if headers leak; links open in the browser |
| 5 | Expo auth, Google, Apple (B2); merge (B4); deletion (B3); session rules | Before authenticated previews / Before release | **Blocked** |
| 6 | Entitlements + webhook (B7); reward verification (B5); config (B6); unlock status (B15) | Before billing and ads | **Blocked** |
| 7 | Device registration + sender (B11); iOS config (B6); events (B16) | Before authenticated previews / Before release | Push blocked; the rest can proceed |
| 8 | Cursor paging, ETag, rate limits | Before release | Accept page numbers |
| 9–10 | Association files (B12); web deletion page (B3); full catalogue | Before release | **Release blocked** |

## 10. Main risks

| Risk | Response |
| --- | --- |
| Apple rejects it as another wallpaper app | Daily drops, lock preview, collections and sync are core, not extras; strong review notes |
| Blur is slow on older Android | Solid colour below Android 12; no blur inside grids |
| 40 MB budget with ad, purchase and crash libraries | Measure from the first Phase 4 build |
| Very new versions (SDK 58, Gesture Handler 3, ESLint 10) clash | Prove the risky pairs in Phases 1–2; step back one version if needed |
| Store claims that are not true yet | Q9; every benefit has a check before release |
