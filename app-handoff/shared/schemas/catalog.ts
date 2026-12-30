// Copied from website repo 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9 on 2026-12-30. Source of truth is the website; re-export, don't edit.
import { z } from "zod";

/**
 * Catalogue query strings, kept apart from the Zod schema in catalog.ts so the browser
 * code that builds "Load more" links does not ship Zod (task 3.11 bundle budget).
 */
export const DEFAULT_PAGE_SIZE = 24;

/** Query string for a catalogue query, leaving out defaults ("" when nothing is set). */
export function catalogSearch(q: Partial<CatalogQuery>): string {
  const p = new URLSearchParams();
  for (const k of [
    "q",
    "category",
    "collection",
    "color",
    "tag",
    "device",
    "tier",
    "date",
  ] as const) {
    const v = q[k];
    if (v) p.set(k, v);
  }
  if (q.ids?.length) p.set("ids", q.ids.join(","));
  if (q.sort && q.sort !== "new") p.set("sort", q.sort);
  if (q.pageSize && q.pageSize !== DEFAULT_PAGE_SIZE) p.set("pageSize", String(q.pageSize));
  if (q.page && q.page > 1) p.set("page", String(q.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/**
 * Public catalogue filters (website and app: GET /api/v1/wallpapers). Slugs, not ids,
 * so URLs stay readable. Invalid values are dropped rather than failing the page.
 */
export const CATALOG_SORTS = ["new", "trending", "popular"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];
export const MAX_PAGE_SIZE = 60;
const MAX_IDS = 100;
/** Trending looks at this many hours of downloads (brief 5.2). */
export const TRENDING_HOURS = 72;

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80);
const loose = <T extends z.ZodType>(s: T) => s.optional().catch(undefined);

export const catalogQuerySchema = z.object({
  category: loose(slug),
  collection: loose(slug),
  color: loose(slug),
  tag: loose(slug),
  device: loose(z.enum(["phone", "desktop"])),
  tier: loose(z.enum(["free", "unlock", "exclusive"])),
  q: loose(z.string().trim().min(1).max(100)),
  /** Only these wallpapers (comma-separated ids, at most 100): favourites kept in a browser. */
  ids: loose(
    z
      .string()
      .transform((v) => v.split(",").filter(Boolean))
      .pipe(z.array(z.uuid()).min(1).max(MAX_IDS)),
  ),
  /** A drop day ("2026-12-19"), in the drop time zone. */
  date: loose(z.iso.date()),
  sort: z.enum(CATALOG_SORTS).catch("new"),
  page: z.coerce.number().int().min(1).max(500).catch(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).catch(DEFAULT_PAGE_SIZE),
});
export type CatalogQuery = z.infer<typeof catalogQuerySchema>;

/** Parses URL search params (first value of each). */
export function parseCatalogQuery(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
) {
  const get = (k: string) => {
    const v = params instanceof URLSearchParams ? params.get(k) : params[k];
    return (Array.isArray(v) ? v[0] : v) ?? undefined;
  };
  return catalogQuerySchema.parse(
    Object.fromEntries(
      [
        "category",
        "collection",
        "color",
        "tag",
        "device",
        "tier",
        "q",
        "ids",
        "date",
        "sort",
        "page",
        "pageSize",
      ].map((k) => [k, get(k) || undefined]),
    ),
  );
}

/**
 * Trending score over the last TRENDING_HOURS: downloads, with unlocks counting double
 * (an unlock means more effort). Mirrored in SQL by the catalogue query.
 */
export function trendingScore(downloads: number, unlocks: number): number {
  return downloads + 2 * unlocks;
}
