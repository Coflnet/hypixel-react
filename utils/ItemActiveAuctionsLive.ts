/**
 * Pure helpers that keep the active auction list of an item page (`/item/{tag}?range=active`) live: auctions pushed by the
 * socket's `active/{tag}` topic are inserted in sort position (or get their new price), auctions reported gone are dropped,
 * and a (possibly cached) page load never brings a gone auction back or loses one that was pushed while it was loading.
 */

export type ItemActiveAuctionOrder = 'LOWEST_PRICE' | 'HIGHEST_PRICE' | 'ENDING_SOON'

/** how many gone uuids are remembered to filter stale (cached) page responses */
export const MAX_REMEMBERED_GONE = 500

/** converts a pushed `activeAuction` into the card shape of the item page; the price mirrors the overview endpoint */
export function toRecentAuction(auction: ActiveAuctionPreview, seller: Player): RecentAuction {
    return {
        uuid: auction.uuid,
        price: auction.highestBidAmount > 0 ? auction.highestBidAmount : auction.startingBid,
        end: auction.end,
        seller,
        playerName: auction.playerName || ''
    }
}

function compareForOrder(a: RecentAuction, b: RecentAuction, order: string): number {
    switch (order) {
        case 'HIGHEST_PRICE':
            return b.price - a.price
        case 'ENDING_SOON':
            return a.end.getTime() - b.end.getTime()
        default:
            return a.price - b.price
    }
}

/** index the auction belongs at, -1 when it sorts behind the loaded window while more pages exist */
function findSortedIndex(list: RecentAuction[], auction: RecentAuction, order: string, hasMore: boolean): number {
    const index = list.findIndex(other => compareForOrder(auction, other, order) < 0)
    if (index >= 0) {
        return index
    }
    return hasMore ? -1 : list.length
}

/**
 * Inserts a pushed auction in sort position, or moves an already shown one after a new bid. A new auction that would sort
 * behind the loaded window (while the server has more pages) is skipped, it belongs to a page that is not loaded yet.
 */
export function upsertLiveAuction(list: RecentAuction[], auction: RecentAuction, order: string, hasMore: boolean): RecentAuction[] {
    const rest = list.filter(a => a.uuid !== auction.uuid)
    const wasShown = rest.length !== list.length
    // an already shown auction stays in the window, at worst at its end
    const index = findSortedIndex(rest, auction, order, hasMore && !wasShown)
    if (index < 0) {
        return list
    }
    return [...rest.slice(0, index), auction, ...rest.slice(index)]
}

export function removeAuction(list: RecentAuction[], uuid: string): RecentAuction[] {
    return list.some(a => a.uuid === uuid) ? list.filter(a => a.uuid !== uuid) : list
}

/** remembers a gone uuid, forgetting the oldest beyond `max` (a Set iterates in insertion order) */
export function rememberGone(gone: Set<string>, uuid: string, max: number = MAX_REMEMBERED_GONE): void {
    gone.delete(uuid)
    gone.add(uuid)
    while (gone.size > max) {
        gone.delete(gone.values().next().value as string)
    }
}

function withoutGoneAndDuplicates(page: RecentAuction[], gone: Set<string>, shown: Set<string>): RecentAuction[] {
    return page.filter(a => {
        if (!a.uuid || gone.has(a.uuid) || shown.has(a.uuid)) {
            return false
        }
        shown.add(a.uuid)
        return true
    })
}

/** appends a further page; skips auctions already shown (live inserts shift the offsets) or reported gone */
export function appendLoadedPage(current: RecentAuction[], page: RecentAuction[], gone: Set<string>): RecentAuction[] {
    const shown = new Set(current.map(a => a.uuid))
    return [...current, ...withoutGoneAndDuplicates(page, gone, shown)]
}

/**
 * Builds the list from a fresh first page. Auctions pushed while it was loading (`live`) are kept in sort position and win
 * over the page's copy (their price is fresher), auctions reported gone are dropped (the overview response may be cached).
 */
export function replaceWithLoadedPage(
    live: RecentAuction[],
    page: RecentAuction[],
    gone: Set<string>,
    order: string,
    hasMore: boolean
): RecentAuction[] {
    let result = withoutGoneAndDuplicates(page, gone, new Set())
    for (const auction of live) {
        result = upsertLiveAuction(result, auction, order, hasMore)
    }
    return result
}
