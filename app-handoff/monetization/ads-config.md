# Ads and sponsors

GET /api/v1/config exposes only data.placements and generic boolean flags relevant to ads. Example fragment: `{"placements":["home_grid","below_related"],"flags":{}}`. The third permitted placement is listing_grid. An empty list enables no placements. No standard flag names, ad unit identifiers, reward policies or sponsor feed are returned. Fail closed when consent, access or configuration is unknown.

## App policy

Obtain consent before loading ads. Use UMP and the appropriate iOS tracking permission. Suppress for Plus and Lifetime. Never place ads near Download or Set wallpaper, above the fold on detail, in checkout or in the unlock controls. Maximum three mobile units per screen, including scrolling. The website uses a 150 px download gap. Keep clear interaction zones. A separately initiated rewarded experience needs verified server support before enabling.

## Separate website model

Web placements are home_after_row_2, grid_native_every_n, wallpaper_below_related, wallpaper_sidebar_desktop, category_top_banner, sticky_footer_mobile and search_results_native. Do not send mobile config names to the web tracker. POST /api/v1/ads/events accepts campaignId, placement, type (impression or click) and device (mobile, tablet or desktop). Record a viewable impression once at least half the card is visible for one second. Only active matching placements count.

Server campaign fields include partnerName, contactEmail, targetUrl, utmCampaign, placements, countries, devices, startsAt, endsAt, priority, impressionCap, priceMinor, currency, unlockEnabled and unlockSeconds. States are draft, active, paused or ended. Keep private contact and commercial terms off devices. The timed unlock response exposes card.href plus nullable title, line, cta, imageUrl and iconUrl. It does not expose the campaign database record.
