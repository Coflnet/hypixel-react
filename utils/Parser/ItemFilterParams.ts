/** query params of an item page that are kept in the URL when the filter changes but are not filters */
export const NON_FILTER_PARAMS = ['range', 'refId', 'conId', 'tags', 'armorSet', 'orderBy', 'q', 'perTagLimit', 'categories', 'page', 'itemNameContains']

/** params never treated as a filter; `apply` was sent by older builds for flat filter links and is rejected by the backend */
export const IGNORED_FILTER_PARAMS = [...NON_FILTER_PARAMS, 'apply']

/**
 * Params that tracking links and browser extensions append to any URL (e.g. Coupert adds `coupert_at_worker`).
 * The backend rejects unknown filter names with a 400 `unknown_filter`, so they must never become filters.
 */
const TRACKING_PARAMS = ['fbclid', 'gclid', 'gbraid', 'wbraid', 'dclid', 'msclkid', 'ttclid', 'twclid', 'yclid', 'mc_cid', 'mc_eid', 'ref', '_ga', '_gl']
const TRACKING_PARAM_PREFIXES = ['utm_', 'coupert_']

function isTrackingParam(key: string): boolean {
    const lowerKey = key.toLowerCase()
    return TRACKING_PARAMS.includes(lowerKey) || TRACKING_PARAM_PREFIXES.some(prefix => lowerKey.startsWith(prefix))
}

/** true for query params that can never be an item filter (page params, tracking and extension params) */
export function isNonFilterParam(key: string): boolean {
    return IGNORED_FILTER_PARAMS.includes(key) || isTrackingParam(key)
}

/** converts flat query entries into an item filter, skipping the params that are not filters */
export function itemFilterFromEntries(entries: [string, any][]): ItemFilter {
    let itemFilter: ItemFilter = {}
    for (const [key, value] of entries) {
        if (!isNonFilterParam(key)) {
            itemFilter[key] = value
        }
    }
    return itemFilter
}

/**
 * The filter reduced to the keys the item has filter options for, so unknown query params never reach the API.
 * Without options (not loaded yet or the request failed) the filter is returned unchanged.
 */
export function keepKnownFilterKeys(itemFilter: ItemFilter, filterOptions: FilterOptions[] | null | undefined): ItemFilter {
    if (!filterOptions || filterOptions.length === 0) {
        return itemFilter
    }
    const knownKeys = new Set(filterOptions.map(option => option.name))
    return Object.fromEntries(Object.entries(itemFilter).filter(([key]) => knownKeys.has(key)))
}
