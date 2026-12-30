# API field guide

Snapshot 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9. Use the site **origin** as the OpenAPI base. All paths below include their prefix. JSON examples use a reduced synthetic test catalogue and mock CDN. Identifiers are illustrative. Account examples omit credentials and private response fields. Read auth.md before testing.

## Common transport

- P means public, S requires a visitor session cookie, D accepts either session or device, O optionally uses either, A means website dashboard only. The staging gate applies independently. Sign-in uses the provider's own response shape outside v1.
- Cache C means `public, max-age=30, s-maxage=30, stale-while-revalidate=300`. N means no-store. Staging proxy applies private, no-store. No handler promises an ETag, conditional GET or 304. Honor actual headers. Never persist authentication or redirect responses in shared caches.
- Page mode uses page (1–500, default 1), meta.page, pageSize, total and totalPages. Stop at totalPages. Only search and wallpapers accept pageSize (1–60, default 24). No cursor. Other routes are unpaged. Invalid catalogue filters fall back or are ignored. Sort new, trending or popular. Slugs filter category, collection, color and tag. Also q (1–100), ids (up to 100 comma-separated UUIDs), date (YYYY-MM-DD), device (phone or desktop), tier (free, unlock or exclusive).
- Limits are route-level per IP where specified. A dash means no explicit route limiter found, not unlimited capacity. Back off with jitter on 429. Avoid replaying mutations or downloads automatically.
- JSON writes use Content-Type application/json. Same-origin checks accept missing Origin or the configured site origin. Do not spoof a browser origin. Request correlation uses x-request-id. Error example `{"error":{"code":"not_found","message":"Wallpaper not found.","requestId":"demo-request-01"}}`. The home handler has no shared error wrapper. Framework and proxy errors can be non-JSON.
- 400 bad_request, 422 validation_error, 401 unauthorized, 403 forbidden, 404 not_found, 409 conflict, 410 gone, 413 payload_too_large, 415 unsupported_media_type, 429 rate_limited, 500 internal_error, 503 service_unavailable. Better Auth has its own errors. Treat 401 as missing session or staging challenge, 403 as refused access, 409 as conflict and 422 as invalid fields.
- Compatibility policy for mobile releases: keep v1 backward compatible, ignore unknown response keys, handle new enum values safely and use a new major prefix for breaking changes. Enforcement and contract CI are pending.

## GET /api/v1/home

Render sections in order. The new section is a marker to load wallpapers.

Access P · C · Unpaged · Limit — · Errors 500

```http
GET /api/v1/home
```

200

```json
{
  "data": [
    {
      "key": "todays_drop",
      "title": "Latest drop",
      "date": "2026-12-01",
      "isToday": false,
      "cards": [
        {
          "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
          "slug": "gallery-test-4",
          "title": "Gallery test 4",
          "tier": "free",
          "picture": {
            "sources": [
              {
                "type": "image/avif",
                "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.avif 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.avif 1080w"
              }
            ],
            "src": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp",
            "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.webp 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp 1080w",
            "width": 1080,
            "height": 2341
          },
          "placeholder": null
        }
      ]
    }
  ]
}
```

## GET /api/v1/config

Read current Android settings. See config/remote-config.md.

Access P · N · Unpaged · Limit — · Errors 500

```http
GET /api/v1/config
```

200

```json
{
  "data": {
    "flags": {},
    "placements": [],
    "minimumVersion": 1,
    "updateMessage": "",
    "playStoreUrl": null
  }
}
```

## GET /api/v1/wallpapers

Filter and sort public cards.

Access P · C · Page mode · Limit — · Errors 500

```http
GET /api/v1/wallpapers?q=Gallery%20test%204&page=1
```

200

```json
{
  "data": [
    {
      "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
      "slug": "gallery-test-4",
      "title": "Gallery test 4",
      "tier": "free",
      "picture": {
        "sources": [
          {
            "type": "image/avif",
            "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.avif 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.avif 1080w"
          }
        ],
        "src": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp",
        "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.webp 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp 1080w",
        "width": 1080,
        "height": 2341
      },
      "placeholder": null
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 24,
    "total": 1,
    "totalPages": 1
  }
}
```

## GET /api/v1/search

Search the catalogue using the same handler as wallpapers.

Access P · C · Page mode · Limit — · Errors 500

```http
GET /api/v1/search?q=Gallery%20test%204&page=1
```

200

```json
{
  "data": [
    {
      "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
      "slug": "gallery-test-4",
      "title": "Gallery test 4",
      "tier": "free",
      "picture": {
        "sources": [
          {
            "type": "image/avif",
            "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.avif 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.avif 1080w"
          }
        ],
        "src": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp",
        "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.webp 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp 1080w",
        "width": 1080,
        "height": 2341
      },
      "placeholder": null
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 24,
    "total": 1,
    "totalPages": 1
  }
}
```

## GET /api/v1/wallpapers/{id}

Read published detail by UUID or slug.

Access P · N · Unpaged · Limit — · Errors 404, 500

```http
GET /api/v1/wallpapers/gallery-test-4
```

200

```json
{
  "data": {
    "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
    "slug": "gallery-test-4",
    "title": "Gallery test 4",
    "description": null,
    "tier": "free",
    "devices": "phone",
    "orientation": "portrait",
    "width": 1290,
    "height": 2796,
    "publishedAt": "2026-12-01T12:04:00.000Z",
    "category": null,
    "tags": [],
    "colors": [
      {
        "name": "Midnight blue",
        "slug": "midnight-blue",
        "hex": "#0B1A3A"
      },
      {
        "name": "Gold",
        "slug": "gold",
        "hex": "#D9A441"
      }
    ],
    "palette": [
      {
        "hex": "#1b2a4a",
        "share": 0.6
      },
      {
        "hex": "#d9a441",
        "share": 0.4
      }
    ],
    "picture": {
      "sources": [
        {
          "type": "image/avif",
          "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.avif 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.avif 1080w"
        }
      ],
      "src": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp",
      "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.webp 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp 1080w",
      "width": 1080,
      "height": 2341
    },
    "placeholder": null,
    "ogImage": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/og-00000004.jpg",
    "seoTitle": null,
    "seoDescription": null,
    "downloads": [
      {
        "variant": "phone",
        "label": "Phone",
        "width": 1290,
        "height": 2796,
        "bytes": 1000,
        "format": "jpeg",
        "url": "/api/v1/wallpapers/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/download?variant=phone"
      }
    ]
  }
}
```

## GET /api/v1/wallpapers/{id}/related

Find similar cards and optional collection context by UUID or slug.

Access P · N · Unpaged · Limit — · Errors 404, 500

```http
GET /api/v1/wallpapers/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/related
```

200

```json
{
  "data": {
    "related": [],
    "collection": null
  }
}
```

## GET /api/v1/wallpapers/{id}/download

Request an available size by UUID. Strip credentials on cross-host redirect.

Access O · N · Unpaged · Limit — · Errors 400, 403, 404, 503, 500

```http
GET /api/v1/wallpapers/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/download?variant=phone
```

302

Location header contains a temporary signed URL. No JSON body.

## POST /api/v1/wallpapers/{id}/unlock

Start empty for an Unlock-tier UUID. A 202 sponsor reply returns sessionId, seconds and card. Submit the returned sessionId to finish. See monetization/model.md.

Access O · N · Unpaged · Limit 30/min · Errors 403, 404, 409, 429, 500

```http
POST /api/v1/wallpapers/01942000-0000-7000-8000-000000000002/unlock

{}
```

200

```json
{
  "data": {
    "status": "needs_sign_in"
  }
}
```

## GET /api/v1/categories

List ordered active categories. Use the category slug as a wallpaper filter.

Access P · C · Unpaged · Limit — · Errors 500

```http
GET /api/v1/categories
```

200

```json
{
  "data": [
    {
      "name": "Painterly",
      "slug": "painterly"
    }
  ]
}
```

## GET /api/v1/colors

List available color buckets with counts.

Access P · C · Unpaged · Limit — · Errors 500

```http
GET /api/v1/colors
```

200

```json
{
  "data": [
    {
      "slug": "midnight-blue",
      "name": "Midnight blue",
      "hex": "#0B1A3A",
      "count": 36
    }
  ]
}
```

## GET /api/v1/collections

Browse published groups. Empty groups may be absent.

Access P · C · Unpaged · Limit — · Errors 500

```http
GET /api/v1/collections?kind=pack
```

200

```json
{
  "data": []
}
```

## GET /api/v1/collections/{slug}

Read a collection or pack and its cards.

Access P · C · Page mode · Limit — · Errors 404, 500

```http
GET /api/v1/collections/blue-hour-pack?page=1
```

200

```json
{
  "data": {
    "id": "01a2c68d-6a22-78be-85b7-b215bb698ee3",
    "slug": "blue-hour-pack",
    "title": "Blue hour pack",
    "kind": "pack",
    "description": "Twelve calm blue wallpapers for the hour after sunset.",
    "seoText": null,
    "seoTitle": null,
    "seoDescription": null,
    "priceMinor": 199,
    "wallpapers": []
  },
  "meta": {
    "page": 1,
    "pageSize": 24,
    "total": 0,
    "totalPages": 1
  }
}
```

## GET /api/v1/drops/{date}

Browse a release day in the configured drop zone. Empty days return 404.

Access P · C · Page mode · Limit — · Errors 400, 404, 500

```http
GET /api/v1/drops/2026-12-01?page=1
```

200

```json
{
  "data": {
    "date": "2026-12-01",
    "timeZone": "Asia/Karachi",
    "previous": null,
    "next": null,
    "wallpapers": [
      {
        "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
        "slug": "gallery-test-4",
        "title": "Gallery test 4",
        "tier": "free",
        "picture": {
          "sources": [
            {
              "type": "image/avif",
              "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.avif 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.avif 1080w"
            }
          ],
          "src": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp",
          "srcSet": "https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/thumb-00000004.webp 400w, https://cdn.e2e.test/test/wallpapers/uncategorized/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/preview-00000004.webp 1080w",
          "width": 1080,
          "height": 2341
        },
        "placeholder": null
      }
    ]
  },
  "meta": {
    "page": 1,
    "pageSize": 24,
    "total": 1,
    "totalPages": 1
  }
}
```

## GET /api/v1/me

Read the signed-in profile.

Access S · N · Unpaged · Limit — · Errors 401, 500

```http
GET /api/v1/me
```

200

```json
{
  "data": {
    "id": "01942000-0000-7000-8000-000000000001",
    "name": "Demo",
    "email": "viewer@example.test",
    "emailVerified": false,
    "createdAt": "2026-12-01T00:00:00.000Z"
  }
}
```

## DELETE /api/v1/me

Delete the visitor account after password confirmation. The required JSON field is password, supplied privately by the visitor. Never automate retries.

Access S · N · Unpaged · Limit — · Errors 400, 401, 403, 422, 500

```http
DELETE /api/v1/me
```

200

```json
{
  "data": {
    "deleted": true
  }
}
```

## GET /api/v1/me/downloads

Return up to 50 recent downloads. Hidden items have null wallpaper.

Access S · N · Unpaged · Limit — · Errors 401, 500

```http
GET /api/v1/me/downloads
```

200

```json
{
  "data": [
    {
      "at": "2026-12-01T00:00:00.000Z",
      "variant": "phone",
      "wallpaper": {
        "slug": "gallery-test-4",
        "title": "Gallery test 4"
      }
    }
  ]
}
```

## GET /api/v1/me/export

Download account.json as an attachment. Nested records are opaque private export data, not an entitlement API.

Access S · N · Unpaged · Limit — · Errors 401, 500

```http
GET /api/v1/me/export
```

200

```json
{
  "data": {
    "user": {
      "id": "01942000-0000-7000-8000-000000000001",
      "name": "Demo",
      "email": "viewer@example.test",
      "emailVerified": false,
      "createdAt": "2026-12-01T00:00:00.000Z"
    },
    "access": [],
    "orders": [],
    "history": [],
    "likes": [],
    "grants": [],
    "installations": [],
    "activity": []
  }
}
```

## GET /api/v1/me/favorites

Cards by default. fields=ids returns UUIDs or null if owner resolution fails, including signed out.

Access O · N · Unpaged · Limit — · Errors 400, 401, 500

```http
GET /api/v1/me/favorites?fields=ids
```

200

```json
{
  "data": ["01a2c68d-6a49-7b96-88ae-84cbea2b9a12"]
}
```

## PUT /api/v1/me/favorites

Add or merge 1–500 UUIDs, newest first. Limit 1,000. Nonvisible or excess IDs can be skipped. Reconcile against returned IDs.

Access D · N · Unpaged · Limit — · Errors 400, 401, 403, 409, 422, 500

```http
PUT /api/v1/me/favorites

{"wallpaperIds":["01a2c68d-6a49-7b96-88ae-84cbea2b9a12"]}
```

200

```json
{
  "data": {
    "added": 1,
    "ids": ["01a2c68d-6a49-7b96-88ae-84cbea2b9a12"]
  }
}
```

## DELETE /api/v1/me/favorites/{wallpaperId}

Remove one favorite idempotently. Actual success is 200 with JSON.

Access D · N · Unpaged · Limit — · Errors 400, 401, 403, 404, 500

```http
DELETE /api/v1/me/favorites/01a2c68d-6a49-7b96-88ae-84cbea2b9a12
```

200

```json
{
  "data": {
    "removed": true
  }
}
```

## POST /api/v1/events

Record 1–50 analytics events. Invalid entries can be dropped.

Access P · N · Unpaged · Limit — · Errors 400, 422, 500

```http
POST /api/v1/events

{"events":[{"name":"share","method":"native","wallpaperId":"01a2c68d-6a49-7b96-88ae-84cbea2b9a12"}]}
```

202

```json
{
  "data": {
    "stored": 1
  }
}
```

## POST /api/v1/ads/events

Count a website sponsor impression or click for an active matching placement.

Access P · N · Unpaged · Limit 120/min · Errors 422, 429, 500

```http
POST /api/v1/ads/events

{"campaignId":"01942000-0000-7000-8000-000000000002","placement":"home_after_row_2","device":"mobile","type":"impression"}
```

202

```json
{
  "data": {
    "counted": false
  }
}
```

## POST /api/v1/reports

Report content or file a DMCA notice. Leave the honeypot website empty.

Access P · N · Unpaged · Limit 5/hour · Errors 400, 403, 422, 429, 500

```http
POST /api/v1/reports

{"kind":"report","reason":"broken","details":"The phone download is unavailable.","wallpaper":"/w/gallery-test-4"}
```

201

```json
{
  "data": {
    "id": "01942000-0000-7000-8000-000000000002",
    "received": true
  }
}
```

## POST /api/v1/admin/uploads

Queue artwork. Dashboard only. Raw JPEG, PNG or WebP up to 60 MiB. X-Upload-Filename is URI encoded. X-Content-Checklist is JSON confirming original, no_signatures, no_brands and no_characters.

Access A · N · Unpaged · Limit — · Errors 400, 401, 403, 413, 415, 422, 503, 500

```http
POST /api/v1/admin/uploads
X-Upload-Filename: blue-dawn.webp
X-Content-Checklist: {"original":true,"no_signatures":true,"no_brands":true,"no_characters":true}
Content-Type: image/webp

[raw file bytes]
```

201

```json
{
  "data": {
    "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
    "status": "processing",
    "title": "Gallery test 4",
    "slug": "gallery-test-4"
  }
}
```

## POST /api/v1/admin/wallpapers/{id}/file

Replace artwork. Dashboard only. Raw JPEG, PNG or WebP up to 60 MiB. X-Upload-Filename is URI encoded. X-Content-Checklist is JSON confirming original, no_signatures, no_brands and no_characters.

Access A · N · Unpaged · Limit — · Errors 400, 401, 403, 413, 415, 422, 503, 404, 409, 500

```http
POST /api/v1/admin/wallpapers/01a2c68d-6a49-7b96-88ae-84cbea2b9a12/file
X-Upload-Filename: blue-dawn.webp
X-Content-Checklist: {"original":true,"no_signatures":true,"no_brands":true,"no_characters":true}
Content-Type: image/webp

[raw file bytes]
```

202

```json
{
  "data": {
    "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
    "mode": "replace"
  }
}
```

## GET /api/v1/admin/uploads/{id}

Dashboard only. Poll processing state.

Access A · N · Unpaged · Limit — · Errors 401, 403, 404, 500

```http
GET /api/v1/admin/uploads/01a2c68d-6a49-7b96-88ae-84cbea2b9a12
```

200

```json
{
  "data": {
    "id": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
    "status": "ready",
    "title": "Gallery test 4",
    "error": null
  }
}
```

## POST /api/auth/sign-up/email

Create a visitor. Send name, email and password. Credentials omitted.

Access P · Provider cache policy · Unpaged · Limit 5/min · Errors 400, 401, 403, 422, 429, 500

```http
POST /api/auth/sign-up/email

{"name":"Demo","email":"viewer@example.test"}
```

200

```json
{
  "user": {
    "id": "01942000-0000-7000-8000-000000000001",
    "name": "Demo",
    "email": "viewer@example.test",
    "emailVerified": false,
    "createdAt": "2026-12-01T00:00:00.000Z"
  }
}
```

## POST /api/auth/sign-in/email

Start a visitor cookie session. Send email and password. Credentials omitted.

Access P · Provider cache policy · Unpaged · Limit 5/min · Errors 400, 401, 403, 422, 429, 500

```http
POST /api/auth/sign-in/email

{"email":"viewer@example.test"}
```

200

```json
{
  "user": {
    "id": "01942000-0000-7000-8000-000000000001",
    "name": "Demo",
    "email": "viewer@example.test",
    "emailVerified": false,
    "createdAt": "2026-12-01T00:00:00.000Z"
  }
}
```

## POST /api/auth/sign-in/social

Start Google browser OAuth when configured. URL and state omitted.

Access P · Provider cache policy · Unpaged · Limit 100/min general · Errors 400, 401, 403, 429, 500

```http
POST /api/auth/sign-in/social

{"provider":"google","callbackURL":"/"}
```

200

```json
{
  "redirect": true
}
```

## GET /api/auth/get-session

Inspect the current cookie session. No active session returns null.

Access P · Provider cache policy · Unpaged · Limit 100/min general · Errors 400, 401, 403, 429, 500

```http
GET /api/auth/get-session
```

200

```json
null
```

## POST /api/auth/sign-out

End the current session and clear local state.

Access S · Provider cache policy · Unpaged · Limit 100/min general · Errors 400, 401, 403, 429, 500

```http
POST /api/auth/sign-out

{}
```

200

```json
{
  "success": true
}
```
