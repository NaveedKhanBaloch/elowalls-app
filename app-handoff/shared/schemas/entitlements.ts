// Copied from website repo 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9 on 2026-12-30. Source of truth is the website; re-export, don't edit.
/**
 * Entitlements (task 6.1): one answer to "does this person have Plus, Lifetime or pack X?"
 * from every source (PayPal now; Google Play, Apple and manual grants later). Pure, so the
 * whole matrix is unit tested; the database side lives in `@repo/db/entitlements`.
 */
export type EntitlementKind = "plus" | "lifetime" | "pack";
export type EntitlementStatus = "active" | "grace" | "cancelled" | "expired" | "revoked";

export interface EntitlementLike {
  kind: EntitlementKind;
  /** The pack's collection (packs only). */
  collectionId: string | null;
  status: EntitlementStatus;
  startsAt: Date;
  /** End of access: period end, trial end or grace end. Null: no end (lifetime, packs). */
  endsAt: Date | null;
}

/** Whether one entitlement gives access at `now`. */
export function grantsAccess(e: EntitlementLike, now: Date): boolean {
  if (e.status === "expired" || e.status === "revoked") return false;
  if (e.startsAt > now) return false;
  // active, grace (payment retrying) and cancelled (paid until the period ends)
  return e.endsAt === null || e.endsAt > now;
}

export interface Access {
  /** Plus or Lifetime: every exclusive, no third-party ads, early drops. */
  member: boolean;
  plus: boolean;
  lifetime: boolean;
  /** When member access ends; null when it does not (Lifetime) or when not a member. */
  memberUntil: Date | null;
  /** A subscription is in its payment grace period (show "update your payment"). */
  inGrace: boolean;
  /** Collections owned as packs. */
  packs: string[];
}

export const NO_ACCESS: Access = {
  member: false,
  plus: false,
  lifetime: false,
  memberUntil: null,
  inGrace: false,
  packs: [],
};

/** Combines every source: the strongest access wins (Lifetime beats Plus; latest end wins). */
export function accessFrom(list: readonly EntitlementLike[], now: Date): Access {
  const live = list.filter((e) => grantsAccess(e, now));
  const lifetime = live.some((e) => e.kind === "lifetime");
  const plus = live.filter((e) => e.kind === "plus");
  const member = lifetime || plus.length > 0;
  let memberUntil: Date | null = null;
  if (!lifetime && plus.length) {
    memberUntil = plus.some((e) => e.endsAt === null)
      ? null
      : new Date(Math.max(...plus.map((e) => (e.endsAt as Date).getTime())));
  }
  return {
    member,
    plus: plus.length > 0,
    lifetime,
    memberUntil,
    inGrace: !lifetime && plus.length > 0 && plus.every((e) => e.status === "grace"),
    packs: [
      ...new Set(
        live.flatMap((e) => (e.kind === "pack" && e.collectionId ? [e.collectionId] : [])),
      ),
    ].sort(),
  };
}

export type WallpaperTier = "free" | "unlock" | "exclusive";
export type AccessDecision = "ok" | "needs_unlock" | "needs_purchase";

/**
 * May this person download this wallpaper? Free: always. Unlock: members, or an unlock
 * that has not expired. Exclusive: members, or a pack containing it.
 */
export function wallpaperAccess(
  w: { tier: WallpaperTier; collectionIds: readonly string[] },
  access: Access,
  opts: { unlocked: boolean },
): AccessDecision {
  if (w.tier === "free" || access.member) return "ok";
  if (w.tier === "unlock") return opts.unlocked ? "ok" : "needs_unlock";
  return w.collectionIds.some((c) => access.packs.includes(c)) ? "ok" : "needs_purchase";
}

/** Provider-neutral subscription states, as payment providers report them. */
export type SubscriptionState =
  "trialing" | "active" | "past_due" | "cancelled" | "suspended" | "expired" | "refunded";

export const DEFAULT_GRACE_DAYS = 3;

/**
 * What a subscription's state means for its Plus entitlement. Trials and paid periods run
 * to the period end; a failed payment keeps access for the grace days while the provider
 * retries; cancelling keeps access until the paid period ends; a refund removes it now.
 */
export function subscriptionEntitlement(
  s: { state: SubscriptionState; periodEnd: Date | null },
  now: Date,
  graceDays = DEFAULT_GRACE_DAYS,
): { status: EntitlementStatus; endsAt: Date | null } {
  switch (s.state) {
    case "trialing":
    case "active":
      return { status: "active", endsAt: s.periodEnd };
    case "past_due":
    case "suspended": {
      const base = s.periodEnd && s.periodEnd > now ? s.periodEnd : now;
      return { status: "grace", endsAt: new Date(base.getTime() + graceDays * 86_400_000) };
    }
    case "cancelled":
      return { status: "cancelled", endsAt: s.periodEnd ?? now };
    case "expired":
      return { status: "expired", endsAt: s.periodEnd ?? now };
    case "refunded":
      return { status: "revoked", endsAt: now };
  }
}

/**
 * Events can arrive out of order (a late "active" after "cancelled"). The newest event time
 * wins; at the same time the more final state wins.
 */
const FINALITY: Record<SubscriptionState, number> = {
  trialing: 0,
  active: 1,
  past_due: 2,
  suspended: 3,
  cancelled: 4,
  expired: 5,
  refunded: 6,
};

export function isNewerState(
  incoming: { state: SubscriptionState; at: Date },
  current: { state: SubscriptionState; at: Date } | null,
): boolean {
  if (!current) return true;
  if (incoming.at.getTime() !== current.at.getTime()) return incoming.at > current.at;
  return FINALITY[incoming.state] >= FINALITY[current.state];
}
