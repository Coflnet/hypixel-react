import Link from 'next/link'

interface MayorWithPerks {
    name: string
    perks?: readonly { name?: string | null }[] | null
}

interface MayorWithMinister extends MayorWithPerks {
    minister?: { name: string; perk?: { name?: string | null } | null } | null
}

interface MarketGroup {
    perk: string
    effect: string
    items: { tag: string; name: string }[]
}

// Perks can also belong to a minister. Match the perk itself because candidates can run with different sets.
const MARKET_GROUPS: MarketGroup[] = [
    {
        perk: 'Mythological Ritual',
        effect: 'Griffin Burrows and mythological creatures supply these crafting materials during the ritual.',
        items: [
            { tag: 'GRIFFIN_FEATHER', name: 'Griffin Feather' },
            { tag: 'ANCIENT_CLAW', name: 'Ancient Claw' },
            { tag: 'ENCHANTED_ANCIENT_CLAW', name: 'Enchanted Ancient Claw' }
        ]
    },
    {
        perk: 'Fishing Festival',
        effect: 'Festival sharks drop these materials for shark bait and shark tooth accessories.',
        items: [
            { tag: 'SHARK_FIN', name: 'Shark Fin' },
            { tag: 'GREAT_WHITE_SHARK_TOOTH', name: 'Great White Shark Tooth' }
        ]
    },
    {
        perk: 'Mining Fiesta',
        effect: 'Ores and gemstones can drop these materials during the fiesta.',
        items: [
            { tag: 'REFINED_MINERAL', name: 'Refined Mineral' },
            { tag: 'GLOSSY_GEMSTONE', name: 'Glossy Gemstone' }
        ]
    },
    {
        perk: 'Pathfinder',
        effect: 'Extra Magic Find on Slayer bosses can increase the supply of rare boss drops.',
        items: [
            { tag: 'JUDGEMENT_CORE', name: 'Judgement Core' },
            { tag: 'OVERFLUX_CAPACITOR', name: 'Overflux Capacitor' }
        ]
    },
    {
        perk: 'Marauder',
        effect: 'Cheaper dungeon reward chests lower the cost of claiming these drops.',
        items: [
            { tag: 'RECOMBOBULATOR_3000', name: 'Recombobulator 3000' },
            { tag: 'FUMING_POTATO_BOOK', name: 'Fuming Potato Book' }
        ]
    },
    {
        perk: 'Stock Exchange',
        effect: 'The Stonks Auction introduces an additional source of Stock of Stonks.',
        items: [{ tag: 'STOCK_OF_STONKS', name: 'Stock of Stonks' }]
    },
    {
        perk: 'Blooming Business',
        effect: 'Garden visitors award extra Fine Flour when their requests are completed.',
        items: [{ tag: 'FINE_FLOUR', name: 'Fine Flour' }]
    },
    {
        perk: 'Sweet Benevolence',
        effect: 'Extra candy during the Spooky Festival can increase the supply of both candy types.',
        items: [
            { tag: 'GREEN_CANDY', name: 'Green Candy' },
            { tag: 'PURPLE_CANDY', name: 'Purple Candy' }
        ]
    },
    {
        perk: 'A Time for Giving',
        effect: 'Winter Sea Creatures can drop Party Gifts while this perk is active.',
        items: [{ tag: 'PARTY_GIFT', name: 'Party Gift' }]
    },
    {
        perk: 'Jerrypocalypse',
        effect: 'Hidden Jerries drop tradeable Jerry Boxes.',
        items: [
            { tag: 'JERRY_BOX_GREEN', name: 'Green Jerry Box' },
            { tag: 'JERRY_BOX_GOLDEN', name: 'Golden Jerry Box' }
        ]
    },
    {
        perk: 'TURBO MINIONS!!!',
        effect: 'Double minion output can increase the supply of materials produced by minions.',
        items: [
            { tag: 'ENCHANTED_CLAY_BALL', name: 'Enchanted Clay Ball' },
            { tag: 'ENCHANTED_SLIME_BALL', name: 'Enchanted Slimeball' }
        ]
    },
    {
        perk: 'Darker Auctions',
        effect: 'Scorpius’s Darker Auctions once supplied these items. Both now appear in regular Dark Auctions.',
        items: [
            { tag: 'HEGEMONY_ARTIFACT', name: 'Hegemony Artifact' },
            { tag: 'MIDAS_STAFF', name: 'Midas Staff' }
        ]
    }
]

function MayorMarketGroup({
    mayor,
    label,
    minister
}: {
    mayor: MayorWithPerks
    label: string
    minister?: MayorWithMinister['minister']
}) {
    const perks = new Set(mayor.perks?.map(perk => perk.name?.trim().toLowerCase()))
    const ministerPerk = minister?.perk?.name?.trim().toLowerCase()
    const groups = MARKET_GROUPS.filter(group => {
        const perk = group.perk.toLowerCase()
        return perks.has(perk) || perk === ministerPerk
    })

    return (
        <div className="col">
            <div className="card h-100">
                <div className="card-body">
                    <p className="mb-1 text-body-secondary">{label}</p>
                    <h3 className="h5">{mayor.name}</h3>
                    {groups.length > 0 ? (
                        <ul className="list-unstyled mb-0">
                            {groups.map(group => (
                                <li key={group.perk} className="border-top mt-3 pt-3">
                                    <h4 className="h6">{group.perk}</h4>
                                    {group.perk.toLowerCase() === ministerPerk ? (
                                        <p className="mb-1 text-body-secondary small">Minister · {minister?.name}</p>
                                    ) : null}
                                    <p className="mb-2">{group.effect}</p>
                                    <ul className="list-inline mb-0">
                                        {group.items.map(item => (
                                            <li key={item.tag} className="list-inline-item">
                                                <Link href={`/item/${item.tag}`}>{item.name}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mb-0">
                            {mayor.perks?.length || ministerPerk
                                ? 'No items in the watchlist match the listed perks.'
                                : 'Perk information is unavailable.'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function MayorMarketItems({
    currentMayor,
    nextMayor
}: {
    currentMayor?: MayorWithMinister | null
    nextMayor?: MayorWithPerks | null
}) {
    return (
        <section className="my-4" aria-labelledby="mayor-market-items">
            <h2 id="mayor-market-items">Items affected by mayor perks</h2>
            <p>These items have a known link to a listed perk. Open an item to check its price history and trading volume.</p>
            {currentMayor || nextMayor ? (
                <div className="row row-cols-1 row-cols-md-2 g-3">
                    {currentMayor ? <MayorMarketGroup mayor={currentMayor} label="Current mayor" minister={currentMayor.minister} /> : null}
                    {nextMayor ? <MayorMarketGroup mayor={nextMayor} label="Election leader · if elected" /> : null}
                </div>
            ) : (
                <p>Mayor perk data is currently unavailable.</p>
            )}
            <Link href="/mayor#mayor-flips" className="btn btn-outline-primary mt-3">
                View mayor flip predictions
            </Link>
        </section>
    )
}
