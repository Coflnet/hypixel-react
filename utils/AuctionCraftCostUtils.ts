import { postApiModPricingBreakdown } from '../api/_generated/skyApi'
import type { CraftPrice, ItemRepresent, PricingBreakdwon } from '../api/_generated/skyApi.schemas'
import { getEnchantingTableLevel } from './EnchantingTableEnchants'
import { convertTagToName } from './Formatter'
import { parseDate } from './Parser/APIResponseParser'

export interface AuctionCraftCostPart {
    itemTag?: string
    name: string
    count: number
    price: number
    /** experience levels the enchanting table charges for an enchantment that has no market price */
    enchantingTableExperience?: number
}

export interface AuctionCraftCost {
    /** Cost of a single item; undefined if the base item has no known price */
    total?: number
    parts: AuctionCraftCostPart[]
    isBaseOnly: boolean
}

// the API answers with 0 or a 20b placeholder if it knows no price, ingame everything from 10b is shown as unavailable
const UNAVAILABLE_BASE_PRICE = 10_000_000_000

export async function loadAuctionCraftCost(auction: any): Promise<AuctionCraftCost> {
    const item = toCraftCostItem(auction)
    const response = await postApiModPricingBreakdown([item])
    if (response.status !== 200 || !Array.isArray(response.data)) throw new Error('Could not load the craft cost')
    return parseAuctionCraftCost(response.data, item.tag)
}

/**
 * Converts an auction, as returned by the API, to the item format of the pricing breakdown.
 * That endpoint reads these values only from the extra attributes, which flatNbt does not contain:
 * - timestamp: without it the item counts as created before 2021 and gets gemstone slot costs added
 * - modifier: the reforge, only recognized in lower case
 * - tier: selects the price of pets
 */
function toCraftCostItem(auction: any): ItemRepresent {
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

function parseAuctionCraftCost(breakdown: PricingBreakdwon[], itemTag: ItemRepresent['tag']): AuctionCraftCost {
    const rawParts = breakdown[0]?.craftPrice || []
    const base = rawParts[0]
    const basePrice = base?.price || 0
    const isAvailable = basePrice > 0 && basePrice < UNAVAILABLE_BASE_PRICE
    const parts = mergeCraftCostParts(rawParts)

    return {
        total: isAvailable ? parts.reduce((sum, part) => sum + part.price, 0) : undefined,
        parts,
        isBaseOnly: isAvailable && rawParts.length === 1 && base.itemTag === itemTag && base.formattedReson === 'Base Item price'
    }
}

// The API lists e.g. every applied hot potato book on its own. The price of an entry already includes its count.
function mergeCraftCostParts(rawParts: CraftPrice[]): AuctionCraftCostPart[] {
    const merged = new Map<string, AuctionCraftCostPart>()
    rawParts
        .filter(part => part.itemTag || part.price > 0)
        .forEach(part => {
            const key = (part.itemTag || part.attribute) as string
            const existing = merged.get(key)
            if (existing) {
                existing.count += part.count
                existing.price += part.price
            } else {
                merged.set(key, { itemTag: part.itemTag || undefined, name: convertTagToName(key), count: part.count, price: part.price })
            }
        })
    return Array.from(merged.values()).map(addEnchantingTableExperience)
}

// enchantments from the enchanting table have no auction or bazaar price, they cost experience levels instead
function addEnchantingTableExperience(part: AuctionCraftCostPart): AuctionCraftCostPart {
    const tableLevel = part.price <= 0 && part.itemTag ? getEnchantingTableLevel(part.itemTag) : null
    return tableLevel ? { ...part, enchantingTableExperience: tableLevel.experienceCost } : part
}

export function isCraftCostPartMissingPrice(part: AuctionCraftCostPart): boolean {
    return part.price <= 0 && part.enchantingTableExperience === undefined
}
