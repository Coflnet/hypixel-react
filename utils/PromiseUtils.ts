/**
 * Resolves to `fallback` when `request` fails, so a failed background load (e.g. iOS Safari's "TypeError: Load failed" on a
 * flaky connection) can't become an unhandled promise rejection. Use it where a component fires an ApiHelper request from an
 * effect: ApiHelper already records and reports the failure, the component only needs a value to render its empty state.
 */
export function orFallback<T, F = T>(request: Promise<T>, fallback: F): Promise<T | F> {
    return request.catch(() => fallback)
}
