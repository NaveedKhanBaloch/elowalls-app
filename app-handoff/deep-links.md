# Website links to native screens

Allow only approved HTTPS website hosts, currently elowalls.com and www.elowalls.com. Use the canonical API origin for data. Keep staging links in preview builds. Parse path segments once, reject unexpected hosts and preserve attribution across navigation and login.

| Incoming path               | Resolution                                                                                                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| /w/gallery-test-4           | /w/{slug} → GET /api/v1/wallpapers/{id} with the slug. Keep the returned UUID for unlock and download.                                                                                                                                               |
| /c/painterly                | /c/{slug} → GET /api/v1/categories for the label and /api/v1/wallpapers?category=painterly for cards. No individual category API.                                                                                                                    |
| /collections/blue-hour-pack | /collections/{slug} → GET /api/v1/collections/{slug}. Check kind to distinguish a collection from a pack.                                                                                                                                            |
| /s/{code}                   | Resolve with GET on the website. Server counts a click and returns a no-store 302 Location. Only follow an approved internal target. Codes are 4–32 alphanumeric characters. A missing code returns 404. Avoid prefetching and duplicate resolution. |

Example: /w/gallery-test-4?src=threads&p=blue_04. Preserve src and p on download requests and map p to postId for events. p identifies an Elowalls tracking record, not necessarily a Threads platform ID. Show a safe unavailable screen on missing or withdrawn content. Hand unsupported paths to the browser without a link loop.

## Domain verification

Android: apps/web/app/.well-known/assetlinks.json/route.ts reads app.android.packageName and fingerprints from dashboard settings. Empty configuration returns []. Otherwise it returns the delegate_permission/common.handle_all_urls relation with android_app namespace, package_name and sha256_cert_fingerprints. Set the final package and actual Play App Signing certificate fingerprints. Configure verified HTTPS intent filters in Expo. Test each host directly, without a login challenge or redirect.

iOS: publish /.well-known/apple-app-site-association without an extension, over HTTPS with application/json and no redirects. In applinks.details set appIDs to the real application identifier prefix plus bundle identifier and components for /w/_, /c/_, /collections/* and /s/*. Enable Associated Domains with applinks entries for each intended host. Include both cold and warm launch tests. This file is missing. A domain rename requires new association files, app entitlements, OAuth returns and link tests. Staging Basic auth currently blocks unauthenticated verification.

References: [Android verification](https://developer.android.com/training/app-links/configure-assetlinks), [Apple associated domains](https://developer.apple.com/documentation/xcode/supporting-associated-domains), [Expo Universal Links](https://docs.expo.dev/linking/ios-universal-links/).
