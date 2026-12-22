// Hypixel publishes a new bazaar state every 20 seconds and it is queryable through our api about 4 seconds
// after its `timeStamp` (measured 2026-12: Hypixel's CDN ~2s, updater + storage ~2s).
export const BAZAAR_UPDATE_INTERVAL_MS = 20_000
export const BAZAAR_PIPELINE_LAG_MS = 4_500
export const MIN_POLL_DELAY_MS = 1_000
// A snapshot the user picked on the chart keeps the old, relaxed schedule.
const HISTORIC_REFRESH_DELAY_MS = 25_000
const MIN_HISTORIC_REFRESH_DELAY_MS = 5_000
// Used when the expected next snapshot is already due: indexed by how many polls in a row returned the same
// snapshot, so a late pipeline is caught within ~1.5s while a stalled source backs off to the update interval.
const OVERDUE_RETRY_DELAYS_MS = [1_000, 1_500, 1_500, 2_000, 3_000, 5_000, 10_000, BAZAAR_UPDATE_INTERVAL_MS]

/**
 * How far the local clock is ahead of the server, from the response's `Date` header. The header only has whole
 * seconds, so the server time is on average half a second later than it says. 0 when the header is unavailable.
 */
export function getClockOffsetMs(serverTime: Date | undefined, receivedAtMs: number): number {
    const serverMs = serverTime?.getTime()
    if (serverMs === undefined || !Number.isFinite(serverMs)) return 0
    return receivedAtMs - (serverMs + 500)
}

/** Parses an HTTP `Date` header, undefined when it is missing or not readable (e.g. cross-origin in development). */
export function parseHttpDate(header: string | null | undefined): Date | undefined {
    if (!header) return undefined
    const date = new Date(header)
    return Number.isFinite(date.getTime()) ? date : undefined
}

/** Counts consecutive live polls that brought no newer snapshot than the previous one. */
export function countUnchangedPolls(previousDataTimeMs: number | undefined, dataTimeMs: number, previousCount: number): number {
    if (previousDataTimeMs === undefined || dataTimeMs > previousDataTimeMs) return 0
    return previousCount + 1
}

/** Delay until the next poll for a "now" snapshot: right after the next one is expected to be queryable. */
export function getNextLivePollDelay(dataTimeMs: number, nowMs: number, clockOffsetMs: number, unchangedPolls: number): number {
    const serverNowMs = nowMs - clockOffsetMs
    const untilNextSnapshot = dataTimeMs + BAZAAR_UPDATE_INTERVAL_MS + BAZAAR_PIPELINE_LAG_MS - serverNowMs
    if (untilNextSnapshot >= MIN_POLL_DELAY_MS) {
        return Math.min(untilNextSnapshot, BAZAAR_UPDATE_INTERVAL_MS + BAZAAR_PIPELINE_LAG_MS)
    }
    return OVERDUE_RETRY_DELAYS_MS[Math.min(unchangedPolls, OVERDUE_RETRY_DELAYS_MS.length - 1)]
}

/** Delay until a snapshot picked on the chart is replaced by a live one again (unchanged behaviour). */
export function getHistoricRefreshDelay(dataTimeMs: number, nowMs: number): number {
    return Math.max(MIN_HISTORIC_REFRESH_DELAY_MS, dataTimeMs + HISTORIC_REFRESH_DELAY_MS - nowMs)
}

// Spreads the polls of all viewers so they don't reach the backend in the same second.
const MAX_POLL_JITTER_MS = 300

/** Adds 0-300ms of random jitter to a live poll delay. */
export function withPollJitter(delay: number, random: () => number = Math.random): number {
    return delay + Math.floor(random() * MAX_POLL_JITTER_MS)
}

/**
 * The time to send for a snapshot request: none for "now", so the server's clock decides what is current
 * (a client clock that is off would otherwise ask for an old snapshot) and all viewers share one cache entry.
 */
export function getSnapshotQueryTime(time: Date, isLive: boolean): Date | undefined {
    return isLive ? undefined : time
}

/**
 * Tracks the newest snapshot request, so a late answer for an older request (an earlier time or another
 * item) can't overwrite the newer one. `start` returns a check that stays true until another request starts.
 */
export function createLatestRequestGuard() {
    let current: string | undefined
    return {
        start(itemTag: string, requestedTime: number): () => boolean {
            const key = `${itemTag}|${requestedTime}`
            current = key
            return () => current === key
        }
    }
}
