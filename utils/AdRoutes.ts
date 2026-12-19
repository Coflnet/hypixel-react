const ROUTES_WITHOUT_ADS = ['/', '/about', '/premium', '/account']

/** pages that load ads, and keep a column free for the right rail on wide screens */
export function isAdRoute(pathname: string): boolean {
    return !ROUTES_WITHOUT_ADS.includes(pathname)
}
