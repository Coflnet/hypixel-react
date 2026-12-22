/**
 * The filter the price graph starts with. Without filter options (loading them failed, or the item has none) the filter
 * UI is not shown, so the history must load unfiltered too; a URL filter nobody can see or remove would filter silently.
 * getPrefillFilter keeps the URL filter for empty options because other callers use it while options are still loading.
 */
export function getInitialGraphFilter<T extends object>(filterOptions: unknown[], prefilledFilter: T): T | Record<string, never> {
    return filterOptions.length === 0 ? {} : prefilledFilter
}
