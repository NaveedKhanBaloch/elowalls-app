// Copied from website repo 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9 on 2026-12-30. Source of truth is the website; re-export, don't edit.
/** Wire models for the implemented routes. EntitlementLike in entitlements.ts is a domain model. */
import { z } from "zod";
const s = z.string(),
  n = z.int(),
  b = z.boolean(),
  id = z.uuid(),
  opt = s.nullable(),
  o = z.object,
  a = z.array,
  lit = z.literal;
export const tierSchema = z.enum(["free", "unlock", "exclusive"]);
export const variantSchema = z.enum([
  "thumb",
  "preview",
  "phone_max",
  "phone",
  "phone_hd",
  "desktop",
  "og",
  "original",
]);
export const downloadVariantSchema = variantSchema.exclude(["thumb", "preview", "og"]);
export const pictureSchema = o({
  sources: a(o({ type: s, srcSet: s })),
  src: s,
  srcSet: s,
  width: n,
  height: n,
});
export const categorySchema = o({ name: s, slug: s });
export const colorSchema = categorySchema.extend({ hex: s, count: n });
export const cardSchema = o({
  id,
  slug: s,
  title: s,
  tier: tierSchema,
  picture: pictureSchema,
  placeholder: opt,
});
export const cardsSchema = a(cardSchema);
export const wallpaperSchema = cardSchema.extend({
  description: opt,
  devices: z.enum(["phone", "desktop", "both"]),
  orientation: z.enum(["portrait", "landscape", "square"]).nullable(),
  width: n.nullable(),
  height: n.nullable(),
  publishedAt: s,
  category: categorySchema.nullable(),
  tags: a(categorySchema),
  colors: a(categorySchema.extend({ hex: s })),
  palette: a(o({ hex: s, share: z.number() })),
  ogImage: opt,
  seoTitle: opt,
  seoDescription: opt,
  downloads: a(
    o({
      variant: downloadVariantSchema,
      label: s,
      width: n,
      height: n,
      bytes: n,
      format: s,
      url: s,
    }),
  ),
});
const group = o({ slug: s, title: s, kind: z.enum(["collection", "pack"]) });
export const collectionCardSchema = group.extend({ count: n, coverUrl: opt });
export const collectionSchema = group.extend({
  id,
  description: opt,
  seoText: opt,
  seoTitle: opt,
  seoDescription: opt,
  priceMinor: n.nullable(),
  wallpapers: cardsSchema,
});
export const relatedSchema = o({
  related: cardsSchema,
  collection: group.extend({ cards: cardsSchema }).nullable(),
});
export const homeSchema = a(
  z.union([
    o({ key: lit("todays_drop"), title: s, date: s, isToday: b, cards: cardsSchema }),
    o({ key: z.enum(["trending", "editors_picks"]), title: s, cards: cardsSchema }),
    o({ key: lit("collections"), title: s, items: a(collectionCardSchema) }),
    o({ key: lit("colors"), title: s, items: a(colorSchema) }),
    o({ key: lit("new"), title: s }),
  ]),
);
export const metaSchema = o({ page: n, pageSize: n, total: n, totalPages: n });
export const dropSchema = o({
  date: s,
  timeZone: s,
  previous: opt,
  next: opt,
  wallpapers: cardsSchema,
});
export const configSchema = o({
  flags: z.record(s.regex(/^[a-z][a-z0-9_]{0,39}$/), b),
  placements: a(z.enum(["home_grid", "listing_grid", "below_related"])).max(3),
  minimumVersion: n.min(1).max(2100000000),
  updateMessage: s.max(300),
  playStoreUrl: z.url().startsWith("https://play.google.com/").nullable(),
});
export const eventSchema = o({
  name: z.enum(["wallpaper_view", "share", "favorite"]),
  wallpaperId: id.optional(),
  src: s
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_-]{1,32}$/)
    .optional(),
  postId: s
    .trim()
    .regex(/^[A-Za-z0-9_-]{1,64}$/)
    .optional(),
  method: z.enum(["native", "copy"]).optional(),
});
export const eventsSchema = o({ events: a(eventSchema).min(1).max(50) });
export const sponsorSchema = o({
  status: lit("sponsor"),
  sessionId: id,
  seconds: n,
  card: o({ title: opt, line: opt, cta: opt, href: s, imageUrl: opt, iconUrl: opt }),
});
export const unlockSchema = z.union([
  o({ status: lit("member") }),
  o({ status: lit("needs_sign_in") }),
  o({ status: lit("quota_reached"), quota: n, resetsAt: s }),
  o({ status: lit("unlocked"), expiresAt: s }),
  o({ status: lit("too_early"), secondsLeft: n }),
]);
export const userSchema = o({ id, name: s, email: s, emailVerified: b, createdAt: s });
export const favoriteInputSchema = o({ wallpaperIds: a(id).min(1).max(500) });
export const historySchema = a(
  o({ at: s, variant: s, wallpaper: o({ slug: s, title: s }).nullable() }),
);
export const entitlementSchema = o({
  kind: z.enum(["plus", "lifetime", "pack"]),
  collectionId: id.nullable(),
  status: z.enum(["active", "grace", "cancelled", "expired", "revoked"]),
  startsAt: z.date(),
  endsAt: z.date().nullable(),
});
export type Wallpaper = z.infer<typeof wallpaperSchema>;
export type WallpaperCard = z.infer<typeof cardSchema>;
export type Variant = z.infer<typeof variantSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Collection = z.infer<typeof collectionSchema>;
export type Config = z.infer<typeof configSchema>;
export type AnalyticsEvent = z.infer<typeof eventSchema>;
export type Entitlement = z.infer<typeof entitlementSchema>;
