# Questions for the owner

Never paste passwords, keys or tokens in chat; when a secret is needed I will say where to put it.

## Status: answered 2026-12-30

The owner accepted **every recommendation below** ("yes to all"). The recommended answers are now decisions.

| | Decision |
| --- | --- |
| Q1 | Name **Elowalls**, ID **com.elowalls.app** (`.dev` and `.preview` for test builds), scheme `elowalls` |
| Q2 | GitHub repo `NaveedKhanBaloch/elowalls-app`, private at first, public since 2026-12-30 |
| Q3 | Done: six 2x exports are in `design/screens/`. The "Design system" page was not exported; it is not blocking, because its component specs came with Home |
| Q4 | All listed libraries approved |
| Q5 | Main test phone: **Infinix Note 12 (X670), Android 13** |

### Still needs something from the owner

| | What | Before |
| --- | --- | --- |
| Q18 | Install Android Studio; later Xcode 26.4+ | Phase 2; Phase 4 |
| Q6 | Open the staging API paths (B1) and tell me the staging address | Phase 3 |
| Q7 | About 30 published wallpapers on staging, in all three tiers | Phase 3 |
| Q11 | Use the tag `dark` on dark wallpapers | Phase 3 |
| Q17 | Create the accounts | see table |
| Q19 | A low-end Android, one on the latest Android version, and an iPhone | Phase 4 |
| Q25 | Confirm rights to all artwork | Phase 9 |

The questions below are kept as the record of what was agreed.

## Needed before Phase 1

**Q1. App identity.** Hard to change after the first store upload.
Recommended: display name **Elowalls**, Android package and iOS bundle ID **com.elowalls.app**, link scheme `elowalls`. Development and preview builds use `.dev` and `.preview` endings so all three can sit on one phone. I have not checked whether the name or ID is free in the stores.

**Q2. GitHub repository.** This folder had no git repository, so I created one locally. There is nowhere to push or open a pull request yet.
Recommended: a **private** repo `elowalls-app` under NaveedKhanBaloch. May I create it?

**Q3. Screen images.** `design/screens/` has one screenshot of the whole Figma window, not a 2x export per screen. The Figma quota ran out after Home, so Home is exact and the other five are measured to about ±1–2 dp. That is not good enough to call pixel-perfect.
Recommended: before Phase 2, export the six frames as PNG at 2x, plus the "Design system" page, into `design/screens/`. Exporting by hand uses no MCP quota. The screenshot also shows your browser tabs, so I kept it out of git.

**Q4. Libraries outside APP-STACK.md.** Your rules say to ask first. May I add these?

| Library | Why |
| --- | --- |
| expo-haptics | Haptics are in your brief |
| expo-network | Offline detection; also required by the Better Auth client |
| expo-crypto | Secure random device ID |
| react-native-svg | The Figma icons |
| expo-linear-gradient | Tile and featured gradients |
| @tanstack/react-query-persist-client | Cached Home when offline |
| @expo-google-fonts/inter, …/instrument-serif | The two brand fonts |
| expo-store-review (Phase 7) | Rate-the-app prompt |

Recommended: yes to all. The Expo packages that Expo Router itself needs (screens, safe-area, linking, constants, splash screen, status bar, web browser) come along automatically.

**Q5. Which phones do you have?** Phase 1 must run on your phone in Expo Go. Tell me the model and OS version. The App Store has Expo Go for SDK 58 (58.0.10, released 28 December 2026); I could not confirm the Play Store version.

## Needed before Phase 3

**Q6. How does the app reach staging?** I do not have the staging address, and it is behind a password that must not go into the app.
Recommended: open only the API paths (B1). Fallback for Expo Go: a small proxy on your Mac that adds the password from `.env.local`. That fallback cannot support preview builds.

**Q7. Is there real content?** On 2026-12-30 the live API returned 0 wallpapers, categories, colours and collections.
Recommended: about 30 published wallpapers on staging across all three tiers for Phase 3, and a full live catalogue before any store review. An empty app will be rejected.

**Q8. Minimum versions.**
Recommended: **Android 10 (API 29)** and **iOS 17**, matching your test plan. Android 10+ also saves images without a storage permission. Google Play currently requires [target API 36](https://support.google.com/googleplay/android-developer/answer/11926878) for new apps.

**Q9. Paywall promises.** "24 hours early", "live wallpapers", "4K originals" and "matching phone and desktop sets" are not backed by the current API.
Recommended for launch: "Every exclusive wallpaper", "No ads, anywhere in the app", "Every new drop included", "Full-resolution downloads". Add "24 hours early" once the server rule is confirmed.

**Q10. Welcome dots.** Three dots, one designed page.
Recommended: three swipeable pages: 1 as designed, 2 "Made for your lock screen", 3 "Yours to keep". I would draft the copy for your approval. Alternative: one page without dots.

**Q11. "Dark" chip on Home.** The API has no mood filter.
Recommended: it filters by the tag `dark`, which needs you to use that tag consistently.

**Q12. Two shapes look like Figma slips.** The lock mark on the Unlock sheet and the ticks on the paywall are tall ovals.
Recommended: build them as circles.

**Q13. Bell icon on Home.** There is no notifications list in the API.
Recommended: it opens notification settings in Phase 7, and is hidden until then.

**Q14. Error, success and warning colours** are not in the app palette.
Recommended: reuse the website's dark-theme values.

**Q15. "Every morning".** The handoff gives default drops at 10:00 and 20:00, and the example zone is Asia/Karachi, so it is not morning for everyone.
Recommended: "Fresh, hand-edited art every day" (and "every day" on Welcome). Otherwise keep the Figma text.

**Q16. Spelling.** The design uses British spelling (colours, favourites).
Recommended: keep it in the app; use American spelling in the US store listings.

## Needed before Phases 4–6

**Q17. Accounts.** Please start the slow ones early.

| Account | Needed by | Cost |
| --- | --- | --- |
| Expo | Phase 4 | Free tier to start |
| Sentry, mobile project | Phase 1 (can wait) | Existing organisation |
| Apple Developer Program | Phase 4 to test on a real iPhone; Phase 5 at the latest | Paid, yearly |
| Google Play Console | Phase 6 (test purchases) | Paid, once |
| RevenueCat, AdMob, Firebase | Phases 6–7 | Free to start |

Recommended: register Google Play as an **organisation** if you have a registered business. [New personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465) must run a closed test with at least 12 testers for 14 days before release. Confirm current prices when you sign up.

**Q18. Tools on this Mac.** Xcode, Android Studio/SDK and Maestro are not installed.
Recommended: Android Studio before Phase 2, Xcode (26.4 or later, for SDK 58) before Phase 4. Until then every phase report lists emulator and simulator checks as "not tested yet". Is there enough disk space for both?

**Q19. Test devices.** The test plan needs a low-end Android (2–3 GB RAM), a recent Android and an iPhone. Which can you get?
Recommended: buy or borrow a used low-end Android; emulators do not show real performance.

**Q20. Ad unlock before AdMob is verified.**
Recommended: launch the rewarded unlock only when B5 is live. Until then the sheet offers the free sign-in unlock, which works today on the website.

**Q21. Buying without an account.**
Recommended: allow it, and invite sign-in afterwards (B7).

## Needed before release

**Q22. Launch features.** Recommended for version 1: everything in Phases 1–7, English, all countries, phone only, dark theme. Later: tablets, light theme, more languages, widgets.

**Q23. App icon.** No approved icon exists. Recommended: base it on the teal leaf mark from Home. I can prepare drafts in Phase 8.

**Q24. Children and age rating.** Recommended: 13+, not directed at children, because of ads and accounts.

**Q25. Rights to the artwork.** Both stores may ask. Recommended: confirm you hold rights to every published image, including any AI-assisted work, and keep a record.
