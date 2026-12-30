# Access and store behavior

| Tier      | App behavior                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| free      | Offer available sizes immediately, including for guests.                                                                                                     |
| unlock    | Members bypass the gate. Otherwise offer a free sign-in unlock or the server-selected sponsor flow. Recheck expiry before downloading.                       |
| exclusive | Allow Plus, Lifetime or a grant for a pack containing the wallpaper. Otherwise show the appropriate access explanation. Keep unavailable purchases disabled. |

Default website USD prices from shared pricing and database seeds are Plus monthly $2.99, Plus yearly $19.99 with a three-day trial, Lifetime $39.99, Blue hour pack $1.99 and Moonlit pack $2.99. Values are integer minor units (299, 1999, 3999, 199 and 299). Actual prices are configurable. Use localized store prices and eligibility from RevenueCat once integrated. Web checkout remains disabled. No app billing integration exists.

Plus and Lifetime give member access. Suppress all app ads for these users. A pack alone only covers its included Exclusive items. Active, grace and cancelled grants count after startsAt and strictly before endsAt, with null meaning no end. Expired and revoked never count. Show a billing warning in grace. Early access depends on drop rules. The domain schema uses Date objects, not a promised network shape. The future /api/v1/me/entitlements endpoint is absent. Do not use personal exports or client flags as proof. The server enforces downloads.

## Unlock decision tree

POST /api/v1/wallpapers/{UUID}/unlock with an empty body. Each outcome is inside data.

- 200 member or unlocked → proceed. Cache expiresAt only as a UI hint. Unlock records are per wallpaper and user or anonymous device. Default validity is 30 days, configurable 1–365. Existing active grants can be reused.
- 200 needs_sign_in → request visitor authentication. Sign-in is the default method. Quota defaults to three per account per drop-zone day, configurable 1–50. For quota_reached display quota and resetsAt. Never decrement an invented local balance.
- 202 sponsor → show the provided card for seconds (3–30). POST again with sessionId from this response, under the same identity. A too_early result supplies secondsLeft. Respect the server timer. Sessions expire after ten minutes and are single use. A 409 requires starting again. When no campaign qualifies, expect the sign-in path.
- 404 means ineligible or unknown. 429 means back off. A sponsor timer is not an AdMob reward. Reward verification is missing.
