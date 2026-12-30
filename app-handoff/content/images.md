# Image delivery

Use picture.src as the WebP fallback, picture.width and height for layout, and picture.sources (type and srcSet) or picture.srcSet for server-provided alternatives. Select an existing candidate appropriate for the physical display size. Never synthesize a URL from a slug, hash, category, variant or hostname. Never scrape a website image for a private download.

| Variant   | Default target in pixels | Encoding          | Availability            |
| --------- | ------------------------ | ----------------- | ----------------------- |
| thumb     | 400 wide                 | AVIF, WebP        | public, any orientation |
| preview   | 1080 wide                | AVIF, WebP        | public, any orientation |
| og        | 1200 × 630               | JPEG              | public social crop      |
| phone     | 1290 × 2796              | JPEG              | portrait or square      |
| phone_max | 1320 × 2868              | JPEG              | portrait or square      |
| phone_hd  | 1080 × 2340              | JPEG              | portrait or square      |
| desktop   | 3840 × 2160              | JPEG              | landscape               |
| original  | source dimensions        | JPEG, PNG or WebP | private                 |

All phone and desktop files are private. Use phone_hd, never phone-hd. Fixed-ratio crops use the focal point, no upscaling. Actual available sizes are authoritative. Worker settings and optimizer output may differ. For diagnosis only, storage paths look like /{env}/wallpapers/{category-slug}/{uuid}/{variant}-{content-hash}.{ext} on a configured host. The server can change the host and path.

Cards contain placeholder, a nullable PNG data URL decoded from ThumbHash on the server. Pass it as an image URI, not a raw ThumbHash. No raw hash is serialized. Detail includes palette entries such as {"hex":"#1b2a4a","share":0.6}, named colors (name, slug, hex), optional ogImage and downloads (variant, label, dimensions, bytes, format, url).

## Download or set wallpaper

1. Resolve the detail by slug or ID. Render only its downloads. Resolve the supplied relative url against the approved API origin and verify the /api/v1/wallpapers/{UUID}/download path. Preserve variant and optional src and p. Use GET, never prefetch a counted download.
2. Send identity only to the website. A 302 Location points to the signed private file for 300 seconds by default. Follow over HTTPS without forwarding cookies, Authorization, staging credentials or device headers across origins. Test native redirect handling. Never store or log the signed URL.
3. Validate the successful file response before saving it or calling WallpaperManager. For an expired URL request a fresh redirect. A 400 indicates a missing or invalid variant, 403 requires access, 404 means unavailable artwork or size and 503 means delivery is unavailable. Do not attempt to unlock Exclusive content via the Unlock endpoint.
