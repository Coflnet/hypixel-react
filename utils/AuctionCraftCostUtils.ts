import type { ItemRepresent } from '../api/_generated/skyApi.schemas'
import { parseDate } from './Parser/APIResponseParser'

/**
 * Converts an auction, as returned by the API, to the item format of the pricing breakdown.
 * That endpoint reads these values only from the extra attributes, which flatNbt does not contain:
 * - timestamp: without it the item counts as created before 2021 and gets gemstone slot costs added
 * - modifier: the reforge, only recognized in lower case
 * - tier: selects the price of pets
 */
export function toCraftCostItem(auction: any): ItemRepresent {
    return {
        tag: auction.tag,
        itemName: auction.itemName,
        count: auction.count,
        enchantments: Object.fromEntries((auction.enchantments || []).map(enchantment => [enchantment.type, enchantment.level])),
        extraAttributes: {
            ...auction.flatNbt,
            timestamp: parseDate(auction.itemCreatedAt).getTime(),
            modifier: auction.reforge?.toLowerCase(),
            tier: auction.tier
        }
    }
}
