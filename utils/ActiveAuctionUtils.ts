/** Pure helpers of the active auction explorer (/auctions): URL (de)serialisation, chips, live insertion position. */

import { isNonFilterParam } from './Parser/ItemFilterParams'

export type ActiveAuctionOrder = 'LOWEST_PRICE' | 'HIGHEST_PRICE' | 'ENDING_SOON' | 'NEWEST'

export const ACTIVE_AUCTION_ORDERS: { label: string; value: ActiveAuctionOrder }[] = [
    { label: 'Lowest price', value: 'LOWEST_PRICE' },
    { label: 'Highest price', value: 'HIGHEST_PRICE' },
    { label: 'Ending soon', value: 'ENDING_SOON' },
    { label: 'Newest', value: 'NEWEST' }
]

export const DEFAULT_ACTIVE_AUCTION_ORDER: ActiveAuctionOrder = 'LOWEST_PRICE'
export const GROUPED_PER_TAG_LIMIT = 5
export const ACTIVE_AUCTION_PAGE_SIZE = 50
export const MAX_KNOWN_UUIDS = 200

/** the explicit state that drives the request, the URL and the live subscription */
export interface ActiveAuctionQueryState {
    q: string
    tags: string[]
    armorSet: string | null
    categories: string[]
    itemNameContains: string | null
    filters: { [key: string]: string }
    orderBy: ActiveAuctionOrder
    /** 0 = flat list, otherwise the max auctions per item (grouped by item) */
    perTagLimit: number
}

export function createEmptyQueryState(): ActiveAuctionQueryState {
    return {
        q: '',
        tags: [],
        armorSet: null,
        categories: [],
        itemNameContains: null,
        filters: {},
        orderBy: DEFAULT_ACTIVE_AUCTION_ORDER,
        perTagLimit: 0
    }
}

/** URL params that are not item filters (kept in sync with NON_FILTER_PARAMS of ItemFilterParams) */
export const RESERVED_QUERY_KEYS = ['q', 'tags', 'armorSet', 'categories', 'itemNameContains', 'orderBy', 'perTagLimit', 'page', 'pageSize']

const FILTER_UI_KEYS = ['_hide', '_sellerName']

/** item filter keys that have a dedicated control and therefore get no chip */
export const CHIP_HIDDEN_FILTER_KEYS = ['Bin']

export type BinMode = 'all' | 'bin' | 'auction'

/** BIN / auction toggle on top of the `Bin` item filter ("true"/"false"); no key means both */
export function binModeFromState(state: ActiveAuctionQueryState): BinMode {
    const value = (state.filters?.Bin ?? '').toLowerCase()
    return value === 'true' ? 'bin' : value === 'false' ? 'auction' : 'all'
}

export function withBinMode(state: ActiveAuctionQueryState, mode: BinMode): ActiveAuctionQueryState {
    const filters = { ...state.filters }
    if (mode === 'all') {
        delete filters.Bin
    } else {
        filters.Bin = mode === 'bin' ? 'true' : 'false'
    }
    return { ...state, filters }
}

export const BIN_MODE_STORAGE_KEY = 'activeAuctionExplorer.binMode'

export type BinModeStorage = Pick<Storage, 'getItem' | 'setItem'>

function parseBinMode(value: unknown): BinMode {
    return value === 'bin' || value === 'auction' ? value : 'all'
}

/** remembered BIN / auction preference; anything missing, invalid or unreadable means 'all' */
export function readStoredBinMode(storage: BinModeStorage | null | undefined): BinMode {
    try {
        return parseBinMode(storage?.getItem(BIN_MODE_STORAGE_KEY))
    } catch {
        return 'all'
    }
}

export function storeBinMode(storage: BinModeStorage | null | undefined, mode: BinMode): void {
    try {
        storage?.setItem(BIN_MODE_STORAGE_KEY, parseBinMode(mode))
    } catch {
        // storage can be blocked, the preference is then just not remembered
    }
}

/** applies the remembered mode unless the URL already carries an explicit `Bin` param */
export function applyStoredBinMode(state: ActiveAuctionQueryState, mode: BinMode): ActiveAuctionQueryState {
    if (state.filters && Object.prototype.hasOwnProperty.call(state.filters, 'Bin')) {
        return state
    }
    return withBinMode(state, mode)
}

function splitList(value: string | null | undefined): string[] {
    return (value || '')
        .split(',')
        .map(v => v.trim())
        .filter(v => v.length > 0)
}

export function cleanFilters(filters: { [key: string]: any } | undefined | null): { [key: string]: string } {
    const result: { [key: string]: string } = {}
    Object.keys(filters || {}).forEach(key => {
        const value = filters![key]
        if (FILTER_UI_KEYS.includes(key) || RESERVED_QUERY_KEYS.includes(key) || isNonFilterParam(key)) {
            return
        }
        if (value === undefined || value === null || value === '') {
            return
        }
        result[key] = String(value)
    })
    return result
}

/** reads the shareable URL (`?tags=A,B&armorSet=X&orderBy=..&Sharpness=7`) back into a state, unknown keys are item filters */
export function stateFromSearchParams(search: string | URLSearchParams): ActiveAuctionQueryState {
    const params = typeof search === 'string' ? new URLSearchParams(search) : search
    const state = createEmptyQueryState()
    state.q = params.get('q') || ''
    state.tags = splitList(params.get('tags'))
    state.armorSet = params.get('armorSet') || null
    state.categories = splitList(params.get('categories'))
    state.itemNameContains = params.get('itemNameContains') || null
    const order = params.get('orderBy')
    if (ACTIVE_AUCTION_ORDERS.some(o => o.value === order)) {
        state.orderBy = order as ActiveAuctionOrder
    }
    const perTag = Number(params.get('perTagLimit'))
    state.perTagLimit = Number.isFinite(perTag) && perTag > 0 ? Math.floor(perTag) : 0
    const filters: { [key: string]: string } = {}
    params.forEach((value, key) => {
        filters[key] = value
    })
    state.filters = cleanFilters(filters)
    return state
}

/** flat params shared by the URL and the request; defaults are omitted to keep links short */
export function stateToParams(state: ActiveAuctionQueryState): { [key: string]: string } {
    const params: { [key: string]: string } = {}
    if (state.q.trim()) params.q = state.q.trim()
    if (state.tags.length) params.tags = state.tags.join(',')
    if (state.armorSet) params.armorSet = state.armorSet
    if (state.categories.length) params.categories = state.categories.join(',')
    if (state.itemNameContains) params.itemNameContains = state.itemNameContains
    if (state.orderBy !== DEFAULT_ACTIVE_AUCTION_ORDER) params.orderBy = state.orderBy
    if (state.perTagLimit > 0) params.perTagLimit = String(state.perTagLimit)
    Object.assign(params, cleanFilters(state.filters))
    return params
}

export function stateToSearchString(state: ActiveAuctionQueryState): string {
    return new URLSearchParams(stateToParams(state)).toString()
}

/**
 * params of the backend request. The free text `q` is only kept for the URL/input: it has already been resolved into
 * the explicit tags/armorSet/filters (which the user may have edited), so sending it too would re-apply removed chips.
 */
export function stateToRequestParams(state: ActiveAuctionQueryState, page: number, pageSize: number = ACTIVE_AUCTION_PAGE_SIZE): { [key: string]: string | number } {
    const params: { [key: string]: string | number } = stateToParams({ ...state, q: '' })
    params.orderBy = state.orderBy
    params.page = page
    params.pageSize = pageSize
    return params
}

/** a live subscription only makes sense when it is narrowed by at least one tag or filter */
export function hasAnyNarrowing(state: ActiveAuctionQueryState): boolean {
    return (
        state.tags.length > 0 ||
        !!state.armorSet ||
        state.categories.length > 0 ||
        !!state.itemNameContains ||
        Object.keys(cleanFilters(state.filters)).length > 0
    )
}

/** filter object sent with the live subscription */
export function stateToSubscriptionFilter(state: ActiveAuctionQueryState): { [key: string]: string } {
    const filter: { [key: string]: string } = { ...cleanFilters(state.filters) }
    if (state.itemNameContains) filter.itemNameContains = state.itemNameContains
    return filter
}

export const MAX_SUBSCRIPTION_TAGS = 8

/** tags of the live topic: the backend's resolved tag set, capped to the 8 biggest by tagCounts */
export function getSubscriptionTags(resolvedTags: string[], tagCounts: { [tag: string]: number }): string[] {
    if (resolvedTags.length <= MAX_SUBSCRIPTION_TAGS) {
        return [...resolvedTags]
    }
    return [...resolvedTags].sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0)).slice(0, MAX_SUBSCRIPTION_TAGS)
}

/** `active/*` is only allowed with a real filter or name; with resolved tags the topic is always narrow enough */
export function shouldSubscribeLive(state: ActiveAuctionQueryState, resolvedTags: string[]): boolean {
    return resolvedTags.length > 0 || Object.keys(stateToSubscriptionFilter(state)).length > 0
}

export type ChipKind = 'tag' | 'armorSet' | 'category' | 'filter' | 'name'

export interface QueryChip {
    kind: ChipKind
    /** tag / category value, or the filter key */
    key: string
    label: string
}

export function chipsFromState(
    state: ActiveAuctionQueryState,
    tagLabel: (tag: string) => string = t => t,
    armorSetLabel: (armorSet: string) => string = a => `${a} set`
): QueryChip[] {
    const chips: QueryChip[] = []
    // the pieces of an armor set are collapsed into the single set chip
    if (state.armorSet) {
        chips.push({ kind: 'armorSet', key: state.armorSet, label: armorSetLabel(state.armorSet) })
    } else {
        state.tags.forEach(tag => chips.push({ kind: 'tag', key: tag, label: tagLabel(tag) }))
    }
    state.categories.forEach(c => chips.push({ kind: 'category', key: c, label: c }))
    Object.entries(cleanFilters(state.filters))
        .filter(([key]) => !CHIP_HIDDEN_FILTER_KEYS.includes(key))
        .forEach(([key, value]) => chips.push({ kind: 'filter', key, label: `${key}: ${value}` }))
    if (state.itemNameContains) chips.push({ kind: 'name', key: state.itemNameContains, label: `name contains: ${state.itemNameContains}` })
    return chips
}

/** removes one chip; losing the last narrowing chip falls back to a name search for the typed text, removing the name chip clears the text */
export function removeChip(state: ActiveAuctionQueryState, chip: QueryChip): ActiveAuctionQueryState {
    const next: ActiveAuctionQueryState = { ...state, filters: { ...state.filters } }
    switch (chip.kind) {
        case 'tag':
            next.tags = state.tags.filter(t => t !== chip.key)
            break
        case 'armorSet':
            next.armorSet = null
            next.tags = []
            break
        case 'category':
            next.categories = state.categories.filter(c => c !== chip.key)
            break
        case 'filter':
            delete next.filters[chip.key]
            return next
        case 'name':
            next.itemNameContains = null
            next.q = ''
            return next
    }
    const text = state.q.trim()
    if (text && !next.itemNameContains && next.tags.length === 0 && !next.armorSet && next.categories.length === 0) {
        next.itemNameContains = text
    }
    return next
}

/** seller to show: the server resolved name, otherwise the start of the uuid (never an extra request) */
export function getSellerLabel(a: { playerName?: string | null; auctioneerId?: string }): string {
    return a.playerName || (a.auctioneerId || '').slice(0, 8)
}

/**
 * Replaces only the item narrowing (tags, armorSet, categories, itemNameContains) with what the free text resolved to and
 * overlays the filters the resolution itself contains; all other existing filters, the order and the grouping are kept.
 * An unresolvable text falls back to a name search.
 */
export function applyResolvedQuery(state: ActiveAuctionQueryState, resolved: ResolvedActiveQuery, q: string): ActiveAuctionQueryState {
    const filters = cleanFilters(resolved.filters)
    const nothingResolved = resolved.tags.length === 0 && !resolved.armorSet && !resolved.itemNameContains && Object.keys(filters).length === 0
    return {
        ...state,
        q,
        tags: [...resolved.tags],
        armorSet: resolved.armorSet || null,
        categories: [],
        filters: { ...cleanFilters(state.filters), ...filters },
        itemNameContains: nothingResolved && q.trim() ? q.trim() : resolved.itemNameContains || null
    }
}

/** narrowing by a suggestion; the typed text and itemNameContains stay so the search remains a broad name search underneath */
export function applySuggestion(state: ActiveAuctionQueryState, suggestion: ActiveQuerySuggestion): ActiveAuctionQueryState {
    if (suggestion.kind === 'armorSet') {
        return { ...state, filters: { ...state.filters }, armorSet: suggestion.key, tags: [] }
    }
    return { ...state, filters: { ...state.filters }, armorSet: null, tags: [suggestion.key] }
}

/** remembers `armorSet key -> display label` from suggestions and from a resolver result that itself resolved to a set; returns a new map */
export function rememberArmorSetLabels(
    labels: { [key: string]: string },
    suggestions: ActiveQuerySuggestion[] | undefined | null,
    resolved?: { armorSet?: string | null; description?: string } | null
): { [key: string]: string } {
    const next = { ...labels }
    ;(suggestions || []).forEach(s => {
        if (s.kind === 'armorSet' && s.key && s.label) next[s.key] = s.label
    })
    if (resolved?.armorSet && resolved.description) next[resolved.armorSet] = resolved.description
    return next
}

export function armorSetChipLabel(set: string, labels: { [key: string]: string }, fallback: (set: string) => string): string {
    return labels[set] || fallback(set)
}

export function isSuggestionApplied(state: ActiveAuctionQueryState, suggestion: ActiveQuerySuggestion): boolean {
    return suggestion.kind === 'armorSet' ? state.armorSet === suggestion.key : state.tags.includes(suggestion.key)
}

/** the "Narrow to:" options; hidden as soon as one of them is applied (removing its chip brings them back) */
export function visibleSuggestions(suggestions: ActiveQuerySuggestion[], state: ActiveAuctionQueryState): ActiveQuerySuggestion[] {
    if (!state.q.trim() || suggestions.some(s => isSuggestionApplied(state, s))) return []
    return suggestions
}

export function getAuctionPrice(a: { highestBidAmount: number; startingBid: number }): number {
    return a.highestBidAmount > 0 ? a.highestBidAmount : a.startingBid
}

type Sortable = { highestBidAmount: number; startingBid: number; end: Date; start?: Date }

function compareForOrder(a: Sortable, b: Sortable, order: ActiveAuctionOrder): number {
    switch (order) {
        case 'LOWEST_PRICE':
            return getAuctionPrice(a) - getAuctionPrice(b)
        case 'HIGHEST_PRICE':
            return getAuctionPrice(b) - getAuctionPrice(a)
        case 'ENDING_SOON':
            return a.end.getTime() - b.end.getTime()
        case 'NEWEST':
            return (b.start ?? b.end).getTime() - (a.start ?? a.end).getTime()
    }
}

/**
 * Index at which a live auction belongs in the loaded (already sorted) window, or -1 when it would sort behind the
 * last loaded element while more pages exist (it then belongs to a not yet loaded page and is only counted as new).
 */
export function findInsertIndex(list: Sortable[], item: Sortable, order: ActiveAuctionOrder, hasMore: boolean): number {
    for (let i = 0; i < list.length; i++) {
        if (compareForOrder(item, list[i], order) < 0) {
            return i
        }
    }
    return hasMore ? -1 : list.length
}

export const LIVE_TRACK_MAX_AGE_MS = 10 * 60 * 1000

export type LiveAddedMap = Map<string, { item: ActiveAuctionPreview; at: number }>
export type LiveGoneMap = Map<string, number>

/** drops live bookkeeping entries older than `maxAge` */
export function pruneLive(liveAdded: LiveAddedMap, liveGone: LiveGoneMap, now: number = Date.now(), maxAge: number = LIVE_TRACK_MAX_AGE_MS): void {
    liveAdded.forEach((v, k) => {
        if (now - v.at > maxAge) liveAdded.delete(k)
    })
    liveGone.forEach((at, k) => {
        if (now - at > maxAge) liveGone.delete(k)
    })
}

/** removes auctions the socket reported gone after the snapshot the list was built from; never duplicates a uuid */
export function filterGoneAfter(items: ActiveAuctionPreview[], snapshotAt: number, liveGone: LiveGoneMap): ActiveAuctionPreview[] {
    const seen = new Set<string>()
    return items.filter(i => {
        const goneAt = liveGone.get(i.uuid)
        if ((goneAt !== undefined && goneAt > snapshotAt) || seen.has(i.uuid)) return false
        seen.add(i.uuid)
        return true
    })
}

/**
 * Makes a (possibly stale) response never override fresher socket knowledge: drops auctions reported gone after the
 * snapshot and re-inserts auctions added live after the snapshot that the response lacks, in sort position.
 */
export function reconcileWithLive(
    items: ActiveAuctionPreview[],
    snapshotAt: number,
    liveAdded: LiveAddedMap,
    liveGone: LiveGoneMap,
    orderBy: ActiveAuctionOrder,
    hasMore: boolean = false
): ActiveAuctionPreview[] {
    const result = filterGoneAfter(items, snapshotAt, liveGone)
    const present = new Set(result.map(i => i.uuid))
    const missing = Array.from(liveAdded.entries())
        .filter(([uuid, v]) => v.at > snapshotAt && !present.has(uuid) && !((liveGone.get(uuid) ?? -Infinity) > v.at))
        .sort((a, b) => a[1].at - b[1].at)
    for (const [uuid, v] of missing) {
        const index = findInsertIndex(result, v.item, orderBy, hasMore)
        if (index < 0) continue
        result.splice(index, 0, v.item)
        present.add(uuid)
    }
    return result
}

/** short text for the time left, e.g. `2d 3h`, `5m 12s`, `ended` */
export function formatTimeLeft(end: Date, now: number = Date.now()): string {
    const seconds = Math.floor((end.getTime() - now) / 1000)
    if (seconds <= 0) return 'ended'
    const d = Math.floor(seconds / 86400)
    const h = Math.floor((seconds % 86400) / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (d > 0) return `${d}d ${h}h`
    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m}m ${s}s`
    return `${s}s`
}
