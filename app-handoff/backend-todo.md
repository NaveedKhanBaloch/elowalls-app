# Backend backlog for the native clients

These items are not part of the callable contract. Paths marked proposed are design targets.

## Before authenticated previews

- [ ] Publish the generated document at GET /api/v1/openapi.json and add route and response compatibility tests in CI. The offline generator alone does not serve HTTP.
- [ ] Add Better Auth Expo support, trusted app callbacks, Google native return and Apple provider for iOS in apps/web/lib/auth/config.ts and index.ts. Test linking, cancellation and account deletion for provider-only users.
- [ ] Define access-token issuance, bearer verification, refresh rotation, reuse detection, sign-out revocation and per-token limits under /api/auth. Update lib/me.ts and optional-session download and unlock handlers. Resolve staging Basic versus bearer transport.
- [ ] Implement verified install ownership and idempotent sign-in merge for device favorites and unexpired unlocks. Protect shared phones and account switches. See lib/favorites.ts, devices.ts and unlocks/unlock.ts.
- [ ] Implement proposed POST /api/v1/devices for platform, push token, permission, install association, rotation and unregister. Add daily-drop worker delivery, opt-out, deduplication and invalid-token cleanup via FCM/APNs or Expo. Dashboard drafts alone cannot send notifications.

## Before billing and ads

- [ ] Add proposed POST /api/webhooks/revenuecat with authentication, idempotency, ordering and account mapping. Reconcile renewals, trials, cancellations, refunds, restores, lifetime and pack purchases into packages/db entitlements.
- [ ] Add proposed GET /api/v1/me/entitlements for effective membership, packs, expiry, grace and ad suppression. Define a stable store-product mapping. Keep the personal export separate.
- [ ] Extend /api/v1/config and dashboard Android/app settings with iOS version and store URL, per-platform flags, drop times and zone, brand metadata, AdMob placements and unit IDs, consent policy and rewarded settings. Define a public sponsor payload if native sponsors are required.
- [ ] Extend /wallpapers/{id}/unlock with server-verified rewarded-ad grants and replay prevention. Define read-only entitlement and unlock state for detail screens. Existing timed sponsor confirmation is not reward verification.

## Before release

- [ ] Serve /.well-known/apple-app-site-association. Populate and test Android assetlinks.json per host and signing identity. Address unauthenticated verification on gated environments.
- [ ] Add stable cursor support to catalogue, search, collection and drop lists, favorites and download history. Preserve page/array responses for old clients. Add ETag and 304 handling for public reads only.
- [ ] Align home error handling, request tracing, field limits and abuse controls across v1. Expand events with agreed install, set-wallpaper, push and reward names, deduplication and privacy controls.
- [ ] Decide whether to expose raw ThumbHash and native image candidates alongside existing picture fields, plus category detail if needed. Verify slug redirects and private-file downloads on both platforms.
- [ ] Review DELETE /me for paid-account retention and social reauthentication. The owner dashboard purchase guard is not a substitute for a self-service deletion policy.
