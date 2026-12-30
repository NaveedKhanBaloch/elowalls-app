# Remote configuration

GET /api/v1/config is public behind any environment gate. Cache-Control is no-store. Seed response:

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

| Field          | Meaning                                                                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| flags          | Boolean dictionary. Keys begin with a lowercase letter and continue with lowercase letters, digits or underscores, maximum 40 characters. Ignore unknown flags. |
| placements     | At most three entries from home_grid, listing_grid, below_related. See ../monetization/ads-config.md.                                                           |
| minimumVersion | Android integer version code 1–2100000000. Compare numerically with the installed build. No iOS minimum is defined.                                             |
| updateMessage  | String up to 300 characters. Show when an update is needed. Supply accessible fallback wording for an empty message.                                            |
| playStoreUrl   | Null or HTTPS Play Store link on play.google.com. If missing do not invent a download destination.                                                              |

The first four fields come from app.android and the last from app.playStoreUrl. Do not treat a network error as a force-update instruction. Daily drop times are absent. Server defaults are 10:00 and 20:00 each day, configurable in Drop rules. Never hardcode those as live reminders. Use home sections and /drops/{date} for published releases only. AdMob units, rewards, app branding and App Store URLs are absent.
