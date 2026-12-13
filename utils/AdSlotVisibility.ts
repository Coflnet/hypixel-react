/**
 * Whether an ad slot renders its container.
 *
 * Until the slot has hydrated it renders what the server sent (`serverShowsAds`), not the live answer: AdsProvider
 * reads the premium cache after mount, and slots inside lazily hydrated boundaries (next/dynamic) hydrate after that.
 * Rendering the live answer there made premium visitors' pages fail hydration (React error #418) on every item page.
 */
export function shouldRenderAdSlot(isHydrated: boolean, serverShowsAds: boolean, shouldShowAds: boolean): boolean {
    return isHydrated ? shouldShowAds : serverShowsAds
}
