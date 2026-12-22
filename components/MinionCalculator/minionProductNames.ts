import { postApiItemsNames } from '../../api/_generated/skyApi'
import { ItemNames, withUnknownTags } from '../../utils/MinionSummary'

/**
 * Display names for item tags, with '' for tags the API has no name for. An empty map when the lookup
 * fails, so callers fall back to formatted tags and may ask again later.
 */
export async function fetchItemNames(tags: string[], options?: RequestInit): Promise<ItemNames> {
    if (tags.length === 0) {
        return {}
    }
    try {
        const response = await postApiItemsNames(tags, options)
        const names = response.status === 200 && response.data && typeof response.data === 'object' ? response.data : undefined
        return names ? withUnknownTags(tags, names) : {}
    } catch {
        return {}
    }
}

/** Server render: bounded so a slow name lookup cannot hold the page, and cached because names rarely change. */
export function fetchItemNamesForServer(tags: string[]): Promise<ItemNames> {
    return fetchItemNames(tags, { signal: AbortSignal.timeout(1500), next: { revalidate: 86400 } } as RequestInit)
}
