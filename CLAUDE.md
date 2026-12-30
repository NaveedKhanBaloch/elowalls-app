# Elowalls app

Wallpaper app for Android (first) and iOS, one Expo codebase. A client of the live website's `/api/v1`. Website and backend are in a separate repo.

Status: **Phase 2 (design system) built, in review. Phase 1 runs on the owner's phone in Expo Go; Phase 2 is not yet checked on a phone, emulator or simulator. Next: Phase 3 (screens with real data).** Update this line at the end of each phase.

## Read before working
- `docs/PLAN.md`: architecture, routes, versions, phases and exit criteria
- `design/screens/*.png` (2x, visual source of truth), `docs/design/README.md` + the file for the screen you are building
- `docs/TEST-PLAN.md`, `docs/QUESTIONS.md` (owner decisions), `docs/BACKEND-REQUESTS.md`
- `app-handoff/`: API contract. `APP-STACK.md` is the agreed stack.

## Working rules
- One phase per session. At the end: all checks pass, report what was tested and on which devices, list what was not tested, commit on `phase-<N>-<name>`, open a PR, then **stop for approval**.
- Ask first: anything that costs money, creating accounts, app name / package / bundle ID, libraries outside APP-STACK.md, store submissions, production EAS Updates, anything irreversible.
- Never edit `app-handoff/`. Missing backend feature → add it to `docs/BACKEND-REQUESTS.md`. Never fake backend behaviour in the app.
- Do not call the Figma MCP. The quota is used up and everything learned is in `docs/design/`. Never write to the Figma file.
- Check a library's current docs before installing. Use `npx expo install` for native packages and record versions in PLAN.md.

## Decided
- Name Elowalls, ID `com.elowalls.app`, scheme `elowalls`. Main test phone: Infinix Note 12 (X670), Android 13.
- All recommendations in `docs/QUESTIONS.md` are accepted, including its Q4 list of extra libraries.

## Code rules
- TypeScript strict. pnpm. Phone portrait and dark theme only.
- Build screens from `src/components/ui` and `src/components/wallpaper`; use `Text` from there, not React Native's. New or changed component → add it to `src/dev/gallery.tsx`.
- `blur` on `Glass` needs a `BlurScope`, and never goes inside a scrolling list (PLAN.md, section 7).
- Colours, type, spacing and radius come from `src/theme/tokens.ts`. No hex values in components.
- API types come from `pnpm api:sync`. Client base is the **origin only**; paths already contain `/api/v1`.
- Use image URLs exactly as returned. Never build CDN URLs. Downloads only via `/api/v1/wallpapers/{id}/download`; never prefetch, log or store the signed URL.
- The server decides access. Local entitlement data is only a UI hint.
- Never auto-retry purchases, unlocks or downloads.
- Requests: `unwrap(api.GET(...), schema)`; errors are always `ApiError`. Add `meta: { persist: true }` to queries that should work offline.
- Never pass `null` through `extra` in `app.config.ts`: Expo Go delivers it as `{}`.
- Spacing classes are dp: `p-20` is 20 dp. Only token colours exist as classes.
- `app.config.ts`, `tailwind.config.ts` and files they import need `.ts` in relative imports and must not import Expo or React Native.
- `src/config/env.ts` holds the environment rules. Preview never falls back to production.
- Unknown enum values, home sections and flags must not crash.
- Every screen has loading, empty, error + retry, and offline states.
- Touch targets ≥ 44 pt / 48 dp, screen-reader labels, text scaling to 130%, reduced motion respected.

## Ads
Never on Welcome, the paywall or the unlock sheet; never near Download/Set wallpaper or while setting; never for Plus/Lifetime. Consent before any ad loads. Controlled by `/api/v1/config`. If consent, access or config is unknown: no ad. **Test ad units only** until the owner says otherwise.

## Secrets
The GitHub repo is public: nothing private in files, commits or pull requests. Never ask for secrets in chat. `EXPO_PUBLIC_*` is readable inside the app: public values only. Real secrets go in EAS or GitHub Actions secrets. `.env.local` is gitignored; verify with `git check-ignore -v .env.local`. Session data only in expo-secure-store. No personal data in logs, Sentry or analytics.

## Store rules
iOS must be clearly more than a gallery (guideline 4.3 names wallpaper apps): daily drops, matching home + lock sets, lock-screen preview, collections, favourites sync. Own content only. Restore purchases on the paywall and in Profile. Account deletion in the app. Never promise a feature that is not live.

## Commands
| Command | Does |
| --- | --- |
| `pnpm start` | Dev server, using the website running on this Mac (port 3000). Phone: scan the QR code in Expo Go (from Phase 4: the development build) |
| `pnpm start:live` | Same, but reading the live API at elowalls.com. Reads only: do not test sign-in, unlocks or reports against it |
| `pnpm android` / `pnpm ios` | Open on the Android emulator / iOS simulator |
| `pnpm api:sync` | Refresh `api-spec/openapi.json` and the types, from `API_SYNC_ORIGIN` or the handoff snapshot |
| `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | Static checks |
| `pnpm test` | Jest + script tests |
| `pnpm bundle:check` | Build the production JavaScript for both platforms and scan it for secrets |
| `pnpm test:contract` | Live API against the OpenAPI file (from Phase 3) |
| `pnpm e2e:android`, `pnpm e2e:ios` | Maestro (from Phase 4) |

API address: host `localhost:3000`, Android emulator `10.0.2.2:3000`, physical phone needs the Mac's network address.

## Folders
`src/app` routes · `src/components/ui` design system · `src/components/wallpaper` cards and grid · `src/dev` component gallery (not in production) · `src/features` screen logic · `src/api` client and queries · `src/lib` storage, links, analytics, ads, entitlements · `src/theme` tokens · `modules/` Kotlin module · `e2e/` Maestro · `docs/` plans
