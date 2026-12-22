/**
 * Enchantments the Hypixel SkyBlock enchanting table offers, with the experience levels each table level costs,
 * the item types the enchantment applies to and the collection reward that discounts it. SkyApi exposes no
 * enchantment metadata, so this is a static copy limited to what the item page shows.
 *
 * Table levels, experience costs and item types come from the NotEnoughUpdates repository file
 * constants/enchants.json (keys max_xp_table_levels, enchants_xp_cost and enchants) at commit
 * aaaea3338b51832cbbd315414567eddef9f924dc:
 * https://raw.githubusercontent.com/NotEnoughUpdates/NotEnoughUpdates-REPO/aaaea3338b51832cbbd315414567eddef9f924dc/constants/enchants.json
 * Frost Walker and Chance are left out: the wiki lists both as removed or no longer obtainable.
 *
 * Discounts come from the "Applying" section of each enchantment's page on the Hypixel SkyBlock wiki
 * (for example https://hypixelskyblock.minecraft.wiki/w/Cleave#Applying), read on 2026-12-03. Every discount
 * there is a flat 25% from one collection tier; enchantments without such a sentence have none. Scavenger's
 * comes from the collection table on https://hypixelskyblock.minecraft.wiki/w/Gold_Ingot instead.
 */
export interface EnchantingTableEnchant {
    name: string
    /** experience levels each level costs, index 0 is level I; the table offers no level beyond the last entry */
    experienceLevels: number[]
    appliesTo: string[]
    /** collection tier whose reward takes the discount off the experience cost, null when no reward discounts this enchantment */
    discount: { collection: string; tier: number } | null
}

export const ENCHANTING_TABLE_DISCOUNT_PERCENT = 25

const enchantingTableEnchants: Record<string, EnchantingTableEnchant> = {
    SHARPNESS: {
        name: 'Sharpness',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Gravel', tier: 4 }
    },
    SMITE: {
        name: 'Smite',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Rotten Flesh', tier: 3 }
    },
    BANE_OF_ARTHROPODS: {
        name: 'Bane of Arthropods',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Spider Eye', tier: 5 }
    },
    // Current Looting books list I–V as table levels. Keep LOOTING for historical item pages.
    LOOTING_NEW: {
        name: 'Looting',
        experienceLevels: [15, 30, 45, 100, 200],
        appliesTo: ['Fishing Rods', 'Swords', 'Pickaxes', 'Drills', 'Axes', 'Longswords', 'Gauntlets', 'Bows'],
        discount: null
    },
    LOOTING: {
        name: 'Looting',
        experienceLevels: [15, 30, 45],
        appliesTo: ['Swords', 'Fishing Rods', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: null
    },
    CUBISM: {
        name: 'Cubism',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Swords', 'Bows', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Pumpkin', tier: 4 }
    },
    CLEAVE: {
        name: 'Cleave',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Pufferfish', tier: 3 }
    },
    LIFE_STEAL: { name: 'Life Steal', experienceLevels: [20, 25, 30], appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'], discount: null },
    GIANT_KILLER: {
        name: 'Giant Killer',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Ghast Tear', tier: 2 }
    },
    CRITICAL: {
        name: 'Critical',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Diamond', tier: 5 }
    },
    FIRST_STRIKE: {
        name: 'First Strike',
        experienceLevels: [20, 30, 40, 75],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Gravel', tier: 6 }
    },
    TRIPLE_STRIKE: {
        name: 'Triple Strike',
        experienceLevels: [20, 30, 40, 75],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: null
    },
    ENDER_SLAYER: {
        name: 'Ender Slayer',
        experienceLevels: [10, 20, 25, 30, 40],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Ender Pearl', tier: 3 }
    },
    EXECUTE: {
        name: 'Execute',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Diamond', tier: 2 }
    },
    THUNDERLORD: {
        name: 'Thunderlord',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Gunpowder', tier: 5 }
    },
    LETHALITY: {
        name: 'Lethality',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Obsidian', tier: 2 }
    },
    SYPHON: { name: 'Drain', experienceLevels: [20, 25, 30], appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'], discount: null },
    VAMPIRISM: {
        name: 'Vampirism',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Ghast Tear', tier: 4 }
    },
    VENOMOUS: {
        name: 'Venomous',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Spider Eye', tier: 6 }
    },
    THUNDERBOLT: {
        name: 'Thunderbolt',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: null
    },
    PROSECUTE: {
        name: 'Prosecute',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: null
    },
    TITAN_KILLER: {
        name: 'Titan Killer',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Ghast Tear', tier: 2 }
    },
    PROTECTION: {
        name: 'Protection',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Armor', 'Carnival Masks'],
        discount: { collection: 'Iron Ingot', tier: 3 }
    },
    BLAST_PROTECTION: {
        name: 'Blast Protection',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Armor', 'Carnival Masks'],
        discount: { collection: 'Gunpowder', tier: 3 }
    },
    PROJECTILE_PROTECTION: {
        name: 'Projectile Protection',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Armor', 'Carnival Masks'],
        discount: { collection: 'Feather', tier: 1 }
    },
    FIRE_PROTECTION: {
        name: 'Fire Protection',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Armor', 'Carnival Masks'],
        discount: { collection: 'Magma Cream', tier: 2 }
    },
    THORNS: { name: 'Thorns', experienceLevels: [15, 30, 45], appliesTo: ['Armor', 'Carnival Masks'], discount: { collection: 'Cactus', tier: 7 } },
    GROWTH: {
        name: 'Growth',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Armor', 'Carnival Masks'],
        discount: { collection: 'Dark Oak Log', tier: 7 }
    },
    FEATHER_FALLING: { name: 'Feather Falling', experienceLevels: [10, 15, 20, 25, 30], appliesTo: ['Boots'], discount: { collection: 'Feather', tier: 2 } },
    DEPTH_STRIDER: { name: 'Depth Strider', experienceLevels: [10, 20, 30], appliesTo: ['Boots'], discount: { collection: 'Pufferfish', tier: 4 } },
    AQUA_AFFINITY: { name: 'Aqua Affinity', experienceLevels: [15], appliesTo: ['Helmets'], discount: null },
    RESPIRATION: { name: 'Respiration', experienceLevels: [10, 20, 30], appliesTo: ['Helmets'], discount: { collection: 'Clay Ball', tier: 3 } },
    SILK_TOUCH: {
        name: 'Silk Touch',
        experienceLevels: [10],
        appliesTo: ['Axes', 'Pickaxes', 'Drills', 'Shovels', 'Gauntlets'],
        discount: { collection: 'String', tier: 5 }
    },
    SMELTING_TOUCH: {
        name: 'Smelting Touch',
        experienceLevels: [5],
        appliesTo: ['Pickaxes', 'Drills', 'Gauntlets'],
        discount: { collection: 'Coal', tier: 2 }
    },
    FORTUNE: {
        name: 'Fortune',
        experienceLevels: [15, 30, 45],
        appliesTo: ['Pickaxes', 'Drills', 'Gauntlets'],
        discount: { collection: 'Gold Ingot', tier: 9 }
    },
    EXPERIENCE: {
        name: 'Experience',
        experienceLevels: [15, 30, 45],
        appliesTo: ['Swords', 'Pickaxes', 'Drills', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Lapis Lazuli', tier: 3 }
    },
    EFFICIENCY: {
        name: 'Efficiency',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Axes', 'Pickaxes', 'Drills', 'Shovels', 'Gauntlets'],
        discount: { collection: 'Redstone Dust', tier: 3 }
    },
    HARVESTING: { name: 'Harvesting', experienceLevels: [5, 10, 15, 20, 25], appliesTo: ['Farming Tools'], discount: { collection: 'Wheat', tier: 3 } },
    PISCARY: { name: 'Piscary', experienceLevels: [8, 16, 24, 36, 48], appliesTo: ['Fishing Rods', 'Fishing Weapons'], discount: null },
    SPIKED_HOOK: {
        name: 'Spiked Hook',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Pufferfish', tier: 3 }
    },
    CASTER: {
        name: 'Caster',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Ink Sac', tier: 5 }
    },
    FRAIL: {
        name: 'Frail',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Clay Ball', tier: 4 }
    },
    ANGLER: {
        name: 'Angler',
        experienceLevels: [10, 20, 30, 40, 50],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Ink Sac', tier: 7 }
    },
    POWER: { name: 'Power', experienceLevels: [10, 20, 30, 40, 50], appliesTo: ['Bows'], discount: { collection: 'Bone', tier: 3 } },
    INFINITE_QUIVER: { name: 'Infinite Quiver', experienceLevels: [10, 15, 20, 25, 30], appliesTo: ['Bows'], discount: { collection: 'String', tier: 6 } },
    LURE: {
        name: 'Lure',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Raw Salmon', tier: 3 }
    },
    MAGNET: {
        name: 'Magnet',
        experienceLevels: [20, 25, 30, 40, 50],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Tropical Fish', tier: 3 }
    },
    LUCK_OF_THE_SEA: {
        name: 'Luck of the Sea',
        experienceLevels: [10, 15, 20, 25, 30],
        appliesTo: ['Fishing Rods', 'Fishing Weapons'],
        discount: { collection: 'Raw Rabbit', tier: 7 }
    },
    SCAVENGER: {
        name: 'Scavenger',
        experienceLevels: [10, 20, 30],
        appliesTo: ['Swords', 'Fishing Weapons', 'Longswords', 'Gauntlets'],
        discount: { collection: 'Gold Ingot', tier: 7 }
    }
}

export interface EnchantingTableLevel extends EnchantingTableEnchant {
    level: number
    /** highest level the enchanting table offers */
    maxLevel: number
    experienceCost: number
    /** experience cost once the collection reward is unlocked, null when no reward discounts this enchantment */
    discountedExperienceCost: number | null
}

/** The enchanting-table level an item tag like ENCHANTMENT_CLEAVE_5 stands for; null for anything the table does not offer */
export function getEnchantingTableLevel(tag: string): EnchantingTableLevel | null {
    const match = tag.toUpperCase().match(/^ENCHANTMENT_(.+)_(\d+)$/)
    const enchant = match ? enchantingTableEnchants[match[1]] : undefined
    const level = match ? Number(match[2]) : 0
    if (!enchant || level < 1 || level > enchant.experienceLevels.length) return null
    const experienceCost = enchant.experienceLevels[level - 1]
    return {
        ...enchant,
        level,
        maxLevel: enchant.experienceLevels.length,
        experienceCost,
        discountedExperienceCost: enchant.discount ? Math.round(experienceCost * (1 - ENCHANTING_TABLE_DISCOUNT_PERCENT / 100)) : null
    }
}
