/**
 * Sizing of the sticky side rail ad (Nitro `format: 'rail'`).
 *
 * The rail is configured with `railCollisionWhitelist: ['*']`, so Nitro skips its own collision scan and renders the
 * configured sizes wherever it places the rail, on top of the page. (Without the wildcard Nitro's scan rejects the rail
 * for every full-width element on the page, such as the footer.) The sizes therefore have to be chosen here from the
 * free space right of the page content. Before, the rail was shown on every window from 1280px and covered up to 190px
 * of the content on 1280-1700px wide windows (e.g. a 1920px screen at 125% or 150% Windows scaling).
 */

export type RailAdSize = [number, number]

export type RailTier = 'wide' | 'narrow' | 'none'

/** the elements whose right edges are the page content: Bootstrap containers and `data-rail-content` wrappers */
export const RAIL_CONTENT_SELECTOR = '.container, [data-rail-content]'

/** the gap Nitro leaves between the rail and the window edge (`railSpacing`) */
export const RAIL_SPACING = 10

const WIDE_RAIL_WIDTH = 300
const NARROW_RAIL_WIDTH = 160

const RAIL_SIZES: Record<Exclude<RailTier, 'none'>, RailAdSize[]> = {
    wide: [
        [160, 600],
        [300, 600],
        [300, 250]
    ],
    narrow: [[160, 600]]
}

// a slot id per tier: the old slot is removed with a delay when the tier changes and must not remove the new one
const RAIL_SLOT_IDS: Record<Exclude<RailTier, 'none'>, string> = {
    wide: 'rail-right',
    narrow: 'rail-right-narrow'
}

function fits(freeWidth: number, railWidth: number): boolean {
    return freeWidth >= railWidth + RAIL_SPACING
}

/** which rail fits into the free space right of the content */
export function getRailTier(freeWidth: number): RailTier {
    if (fits(freeWidth, WIDE_RAIL_WIDTH)) return 'wide'
    if (fits(freeWidth, NARROW_RAIL_WIDTH)) return 'narrow'
    return 'none'
}

/** the space between the rightmost content edge and the window edge; without any content there is no known free space */
export function getFreeRightWidth(viewportWidth: number, contentRightEdges: number[]): number {
    if (contentRightEdges.length === 0) return 0
    return Math.max(0, viewportWidth - Math.max(...contentRightEdges))
}

export function getRailSizes(tier: RailTier): RailAdSize[] {
    if (tier === 'none') return []
    return RAIL_SIZES[tier].map(([width, height]) => [width, height])
}

export function getRailSlotId(tier: Exclude<RailTier, 'none'>): string {
    return RAIL_SLOT_IDS[tier]
}

export function getRailAdConfig(tier: Exclude<RailTier, 'none'>): Record<string, unknown> {
    return {
        format: 'rail',
        rail: 'right',
        railCollisionWhitelist: ['*'],
        railOffsetTop: 100,
        railOffsetBottom: 20,
        railStickyTop: 20,
        railDistance: 0,
        railSpacing: RAIL_SPACING,
        railCloseColor: '#ffffff',
        sizes: getRailSizes(tier),
        report: {
            enabled: true,
            wording: 'Report Ad',
            position: 'bottom-right'
        }
    }
}
