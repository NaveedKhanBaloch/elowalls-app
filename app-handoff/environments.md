# Environments and access

| Profile     | API base                                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| development | http://localhost:3000/api/v1 on the host. Android emulator uses http://10.0.2.2:3000/api/v1 for the host service. Use an approved reachable development origin for a physical device. |
| preview     | https://{staging-web-host}/api/v1 — placeholder. Confirm the generated host in Coolify → Elowalls → staging → web → Domains. It is not tracked in Git.                                |
| production  | https://elowalls.com/api/v1                                                                                                                                                           |

Generated paths include /api/v1 or /api/auth, so configure openapi-fetch with the origin only. Never concatenate two v1 prefixes. Prevent production fallback when preview is unconfigured.

## Staging onboarding

1. Ask the website owner for the current HTTPS origin and temporary gate access via the team secret manager. The separate HTTP Basic challenge can yield 401 even before Better Auth. Do not compile shared gate credentials into a mobile binary. Use a developer-controlled gateway or a private test session. A future bearer header would conflict with Basic on the same request.
2. Behind the gate, use the public visitor sign-up with a dedicated test mailbox. Confirm /api/v1/me in that browser. Never reuse a dashboard account. Request a temporary manual test entitlement from the owner if needed, then test expiry and revocation without real payments.
3. Check config, categories, collections and wallpapers. The optional development/staging seed defaults to 50 wallpaper records, six categories, color buckets, two packs, plan prices, settings and demo sponsor data. The image pipeline is separate. Have the operator supply published files covering each tier. No live inventory or shared test accounts are assumed. Synthetic E2E samples such as Gallery test 4 are separate from ordinary staging seed data. Never seed production.

## Proposed app variables (names only)

No app repository exists here. These are integration names to agree with its developer.

| Names                                                                                                    | Purpose                                                                                         |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| EXPO_PUBLIC_API_ORIGIN, EXPO_PUBLIC_WEB_ORIGIN, EXPO_PUBLIC_APP_ENV                                      | Request base, web link host and environment.                                                    |
| EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID, EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID, EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID | Public OAuth client identifiers if required by the chosen flow.                                 |
| EXPO_PUBLIC_REVENUECAT_ANDROID_SDK_KEY, EXPO_PUBLIC_REVENUECAT_IOS_SDK_KEY                               | Platform-specific public client SDK identifiers only.                                           |
| ADMOB_ANDROID_APP_ID, ADMOB_IOS_APP_ID, EAS_PROJECT_ID, GOOGLE_SERVICES_JSON                             | Native ad identifiers, project identity and Android build configuration file reference.         |
| EXPO_PUBLIC_SENTRY_DSN, SENTRY_ORG, SENTRY_PROJECT                                                       | Crash ingestion and source-map destination.                                                     |
| SENTRY_AUTH_TOKEN, EXPO_TOKEN, STAGING_BASIC_AUTH                                                        | Private build upload, EAS automation and staging synchronization respectively. Keep in CI only. |

Website-only names include BETTER_AUTH_SECRET (session signing), GOOGLE_CLIENT_SECRET (OAuth), DATABASE_URL and REDIS_URL (data services), IP_HASH_SECRET (pseudonymization), BUNNY_TOKEN_KEY (delivery signing), BUNNY_API_KEY (storage administration), BUNNY_STORAGE_PUBLIC_PASSWORD and BUNNY_STORAGE_PRIVATE_PASSWORD (object writes). Never copy these into the app. Future RevenueCat webhook authorization, APNs signing, Firebase service credentials and store submission keys belong in managed server or release credentials only. EXPO_PUBLIC values are readable by users.
