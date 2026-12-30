# Event ingestion

POST /api/v1/events with JSON. Public, 1–50 entries per batch. Example using the synthetic detail ID:

```json
{
  "events": [
    {
      "name": "wallpaper_view",
      "wallpaperId": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12",
      "src": "threads",
      "postId": "blue_04"
    },
    { "name": "share", "wallpaperId": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12", "method": "native" },
    { "name": "favorite", "wallpaperId": "01a2c68d-6a49-7b96-88ae-84cbea2b9a12" }
  ]
}
```

- wallpaper_view for the detail view, share for an actual share or copy, favorite when saved. No other names are accepted here. The event does not mutate favorites.
- Only name is required. wallpaperId must be a UUID when sent. src is trimmed and lowercased, 1–32 letters, digits, underscores or hyphens. postId comes from p and is case-sensitive, same alphabet up to 64 characters. method is native or copy.
- 202 example `{"data":{"stored":3}}`. Invalid names, malformed IDs and entries for unknown wallpapers may be dropped. Invalid optional tracking fields are discarded. A stored count can be zero. Malformed JSON returns 400, bad batch size or structure 422. Do not blindly retry accepted batches. No idempotency key exists.
- The handler attaches an IP hash when available, not the signed-in user. Send no personal data or credentials. Download and unlock are handled by their own routes. Sponsor metrics use /ads/events. App install, set-wallpaper, notification and reward events need a future schema.
