import { ENCHANTING_TABLE_DISCOUNT_PERCENT, type EnchantingTableLevel } from '../../utils/EnchantingTableEnchants'
import { formatRomanNumeral } from '../../utils/LiveDataSummary'

interface Props {
    enchant: EnchantingTableLevel
}

/**
 * Replaces the empty price graph and FAQ of an enchantment level that the enchanting table offers:
 * such a level is applied at the table and never traded, so it has no price to show.
 */
export default function EnchantingTableInfo({ enchant }: Props) {
    const title = `${enchant.name} ${formatRomanNumeral(enchant.level)}`
    return (
        <section className="mt-4 mb-4" aria-label="Enchanting table" data-testid="enchanting-table-info">
            <h2 className="h4">{title} comes from the enchanting table</h2>
            <p>
                {title} is not traded on the Auction House or the Bazaar, so it has no price. You apply it to an item directly at the enchanting table, which
                offers {enchant.name} up to level {formatRomanNumeral(enchant.maxLevel)}.
            </p>
            <h3 className="h6 mb-1">Experience cost</h3>
            <p className="text-body-secondary">{getCostText(title, enchant)}</p>
            <h3 className="h6 mb-1">Applies to</h3>
            <p className="text-body-secondary">{formatList(enchant.appliesTo)}</p>
        </section>
    )
}

function getCostText(title: string, enchant: EnchantingTableLevel): string {
    const cost = `${title} costs ${enchant.experienceCost} experience levels at the enchanting table`
    if (enchant.discountedExperienceCost === null || !enchant.discount) {
        return `${cost}. No collection reward discounts it.`
    }
    const reward = `${enchant.discount.collection} ${formatRomanNumeral(enchant.discount.tier)}`
    return `${cost}, or about ${enchant.discountedExperienceCost} once the ${reward} collection reward unlocks its ${ENCHANTING_TABLE_DISCOUNT_PERCENT}% discount.`
}

function formatList(items: string[]): string {
    if (items.length <= 1) return items.join('')
    return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}
