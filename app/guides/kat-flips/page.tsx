import { Metadata } from 'next'
import Link from 'next/link'
import { getCanonicalUrl, getHeadMetadata } from '../../../utils/SSRUtils'
import { JsonLd } from '../../../components/JsonLd/JsonLd'

const LAST_UPDATED_ISO = '2027-01-02'
const LAST_UPDATED_LABEL = 'January 2, 2027'

const TITLE = 'Is Kat Upgrading Profitable? Kat Flips Guide (Hypixel Skyblock)'
const DESCRIPTION =
    'Is Kat upgrading profitable in Hypixel Skyblock? Learn how Kat flips work, how to calculate pet upgrade profit per hour, and compare historical examples with live buy and resale prices.'
const KEYWORDS = [
    'kat flips',
    'is kat upgrading profitable',
    'kat pet upgrade cost',
    'kat flower',
    'kat bouquet',
    'epic to legendary pet upgrade profit',
    'hypixel skyblock kat flips'
]

export const metadata: Metadata = getHeadMetadata(TITLE, DESCRIPTION, undefined, KEYWORDS, TITLE, getCanonicalUrl('/guides/kat-flips'))

type Example = {
    tag: string
    name: string
    upgrade: string
    days: string
    purchase: string
    resale: string
    profit: string
    perHour: string
    volume: string
}

const FAST_EXAMPLES: Example[] = [
    { tag: 'PET_ENDERMITE', name: 'Endermite', upgrade: 'Epic to Legendary', days: '30 minutes', purchase: '~2M', resale: '~6M', profit: '~5.3M', perHour: 'n/a (short)', volume: '~14' },
    { tag: 'PET_SHEEP', name: 'Sheep', upgrade: 'Epic to Legendary', days: '30 minutes', purchase: '~2.7M', resale: '~6M', profit: '~1.6M', perHour: 'n/a (short)', volume: '~300' }
]

const LONG_EXAMPLES: Example[] = [
    { tag: 'PET_MOOSHROOM_COW', name: 'Mooshroom Cow', upgrade: 'Epic to Legendary', days: '12 hours', purchase: '~5M', resale: '~8M', profit: '~1.9M', perHour: '~161k', volume: '~118' },
    { tag: 'PET_CROW', name: 'Crow', upgrade: 'Epic to Legendary', days: '5 days', purchase: '~19M', resale: '~55.6M', profit: '~11M', perHour: '~91k', volume: '~20' },
    { tag: 'PET_GLACITE_GOLEM', name: 'Glacite Golem', upgrade: 'Epic to Legendary', days: '5 days', purchase: '~12M', resale: '~37.8M', profit: '~5.9M', perHour: '~49k', volume: '~158' },
    { tag: 'PET_TURTLE', name: 'Turtle', upgrade: 'Epic to Legendary', days: '10 days', purchase: '~2.4M', resale: '~25.9M', profit: '~12.5M', perHour: '~52k', volume: '~22' },
    { tag: 'PET_GIRAFFE', name: 'Giraffe', upgrade: 'Epic to Legendary', days: '12 days', purchase: '~3.5M', resale: '~20M', profit: '~11M', perHour: '~38k', volume: '~36' },
    { tag: 'PET_PARROT', name: 'Parrot', upgrade: 'Epic to Legendary', days: '10 days', purchase: '~21M', resale: '~50M', profit: '~11.9M', perHour: '~50k', volume: '~34' }
]

const FAQ: { question: string; answer: string }[] = [
    {
        question: 'Is Kat upgrading profitable in Hypixel Skyblock?',
        answer: 'It can be. Profit comes from buying a lower-rarity pet, paying Kat and then selling it at the higher rarity for more than everything you spent. In the November 2026 snapshot, several Epic to Legendary upgrades showed multi-million coin margins on the live Kat flips page, but margins change daily and low-volume pets are risky.'
    },
    {
        question: 'What are the best Kat flips right now?',
        answer: 'The ranking changes with the market, so check the live Kat flips page at sky.coflnet.com/kat and sort by profit or profit per time. In the November 2026 snapshot, Epic to Legendary upgrades such as Crow, Turtle, Giraffe and Parrot topped the list, while Endermite and Sheep were fast options. By January 2, 2027, Crow, Turtle and Parrot had lost most of their margin.'
    },
    {
        question: 'How do I calculate a Kat flip?',
        answer: 'Add the pet purchase price, Kat’s coin cost, the materials, any time skips and the Auction House fees, then subtract that from the price the pet sells for at the target rarity. Divide the result by the upgrade time in hours to compare long and short upgrades.'
    },
    {
        question: 'What does a Kat Flower do?',
        answer: 'According to the Hypixel SkyBlock wiki, a Kat Flower skips 1 day of the upgrade time and a Kat Bouquet skips 5 days. They are worth it only when the price of the skipped days is smaller than the extra profit you make by finishing sooner.'
    },
    {
        question: 'Can Kat upgrade more than one pet at a time?',
        answer: 'No. Kat takes care of one pet at a time, so your upgrade slot is the limited resource and profit per hour of waiting is the number to compare.'
    },
    {
        question: 'How does pet level change the Kat cost?',
        answer: 'Each pet level reduces the coin cost by 0.3%, up to 30% at level 100. Materials are required in full. Pet items and rarity do not change that discount, and Kat will not upgrade a pet that holds a Tier Boost.'
    },
    {
        question: 'What Taming level do I need to use Kat?',
        answer: 'The wiki lists Taming 1 for Uncommon, 5 for Rare, 10 for Epic, 20 for Legendary and 25 for Mythic as the highest rarity Kat can upgrade a pet to.'
    }
]

const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
}

function ExampleTable({ examples }: { examples: Example[] }) {
    return (
        <div className="table-responsive">
            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>Pet</th>
                        <th>Base upgrade time</th>
                        <th>Buy price (best listing)</th>
                        <th>Median sale price (context only)</th>
                        <th>Profit shown on /kat</th>
                        <th>Estimated profit per Kat hour</th>
                        <th>Volume</th>
                    </tr>
                </thead>
                <tbody>
                    {examples.map(example => (
                        <tr key={example.tag}>
                            <td>
                                <Link href={`/item/${example.tag}`}>{example.name}</Link> ({example.upgrade})
                            </td>
                            <td>{example.days}</td>
                            <td>{example.purchase}</td>
                            <td>{example.resale}</td>
                            <td>{example.profit}</td>
                            <td>{example.perHour}</td>
                            <td>{example.volume}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default function KatFlipsGuidePage() {
    return (
        <div className="d-flex justify-content-center">
            <div style={{ maxWidth: 900 }}>
                <h1>Kat Flips in Hypixel Skyblock: Is Kat Upgrading Profitable?</h1>

                <p className="text-muted small mb-4">
                    Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                </p>

                <p>
                    Kat flips turn the pet upgrade service at the Hub&apos;s Pet Care area into a flip: buy a pet at a lower rarity, let Kat upgrade it, and
                    sell it at the higher rarity. This guide explains how to judge a Kat flip, how to calculate profit per hour of waiting, when a Kat Flower or
                    Kat Bouquet is worth using, and which pets stood out in the November 2026 snapshot. The live list is on the <Link href="/kat">Kat flips page</Link>.
                </p>

                <div className="alert alert-info my-4" role="note">
                    <strong>Market numbers are from November 2026.</strong> The rounded prices, profits and volumes illustrate what the tool showed then. Several of these margins were much smaller by January 2, 2027. Upgrade
                    durations use the listed base timers. Use the <Link href="/kat">live Kat flips</Link> and recent sales on the linked item pages before buying.
                </div>

                <h2>Short answer: is Kat upgrading profitable?</h2>
                <p>
                    Yes, when the resale price at the higher rarity is clearly above the purchase price plus Kat&apos;s cost, the materials and the Auction House
                    fees, and the pet actually sells. In the November 2026 snapshot, several Epic to Legendary upgrades showed profits in the millions of coins. Kat
                    flipping is not a quick cycle though: your only upgrade slot is blocked for the whole upgrade time, so the best flip is the one with the best
                    profit per hour of waiting that still has enough sales to exit.
                </p>

                <h2>How a Kat flip works</h2>
                <ol>
                    <li>Buy a pet at a lower rarity from the Auction House.</li>
                    <li>Give it to Kat and pay her coins and the required materials.</li>
                    <li>Wait for the real-time upgrade timer to finish.</li>
                    <li>Collect the pet at the higher rarity and sell it on the Auction House.</li>
                </ol>
                <p>
                    Kat takes care of one pet at a time, and each pet has its own cost and duration. The highest rarity she can upgrade to depends on your
                    Taming level: Taming 1 for Uncommon, 5 for Rare, 10 for Epic, 20 for Legendary and 25 for Mythic (per the{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Kat" target="_blank" rel="noopener noreferrer">
                        SkyBlock wiki
                    </a>
                    ). Pets holding a Tier Boost are rejected, and a few pets such as the Bingo, Grandma Wolf, Kuudra, Montezuma and Wisp pets cannot be upgraded
                    by Kat at all.
                </p>

                <p>
                    In one recorded Hire Kat offer, a level 23 Epic Snail cost 232,750 coins, 128 Enchanted Red Sand, and 64 Burning Eye. The 6.9%
                    level discount applies to the base 250,000 coin fee. Kat keeps the pet&apos;s total XP and recalculates its level for the new rarity.
                    Compare the timer in your own offer with the base duration in the{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Snail_Pet#Pet_Sitting">Snail upgrade table</a>.
                </p>

                <h2>How to calculate Kat flip profit</h2>
                <p>You can do the maths yourself in a minute:</p>
                <div className="alert alert-info my-4" role="note">
                    <strong>Profit</strong> = resale price at target rarity - (pet purchase price + Kat coin cost + materials + Auction House fees + any time skips)
                    <br />
                    <strong>Profit per hour</strong> = profit / upgrade time in hours
                </div>
                <p>
                    Suppose the pet costs 4M, Kat charges 50k, materials cost 500k, and Auction House fees total 150k. At a 5M sale, you would net 300k
                    without a time skip. A 30-minute upgrade would be 600k per Kat hour, and selling may take additional time.
                </p>
                <ul>
                    <li>
                        <strong>Purchase price:</strong> the lowest price for the pet at its current rarity. A higher level costs more to buy, but Kat&apos;s fee
                        drops by 0.3% per pet level, so compare both.
                    </li>
                    <li>
                        <strong>Kat cost and materials:</strong> both depend on the pet and the target rarity. Price the materials at what you would really pay on
                        the <Link href="/bazaar">Bazaar</Link> or Auction House.
                    </li>
                    <li>
                        <strong>Auction House fees:</strong> remember the fees when you list the finished pet. Use a conservative resale price, such as a recent
                        sale rather than the most expensive listing. See <Link href="/guides/avoid-taxes-and-losses">how to avoid taxes and losses</Link>.
                    </li>
                    <li>
                        <strong>Time:</strong> the same profit over 12 hours and over 12 days are very different flips. Profit per hour tells you which pet deserves
                        the single Kat slot.
                    </li>
                </ul>
                <p>
                    The <Link href="/kat">Kat flips page</Link> does a shortened version of this for you and lets you sort by profit, time or profit per time. Its
                    profit is the lowest Buy It Now price at the target rarity, minus the pet purchase price, minus Kat&apos;s upgrade cost, minus the material
                    cost. The median is shown separately. Deduct Auction House fees and time skips yourself. The lowest
                    Buy It Now can also be a single listing, so check recent sold prices for the target rarity and comparable post-upgrade level before you buy.
                </p>

                <h2>Fast flips versus long upgrades</h2>
                <p>
                    Short upgrades free your slot quickly, which suits an active flipper. Long upgrades often show the largest absolute profit, but the money is
                    tied up for days and the price can move before you sell.
                </p>

                <h3>Fast Kat flips (under an hour)</h3>
                <ExampleTable examples={FAST_EXAMPLES} />
                <p>
                    A huge profit per hour is not meaningful for a 30 minute upgrade: you still need to buy, collect and sell, and the number of sales limits how
                    often you can repeat it. Sheep traded more often than Endermite in the snapshot. Their base Epic to Legendary upgrades both take
                    30 minutes. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Sheep_Pet#Pet_Sitting">Sheep</a> and{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Endermite_Pet#Pet_Sitting">Endermite</a> upgrade tables.
                </p>

                <h3>Long upgrades (12 hours or more)</h3>
                <ExampleTable examples={LONG_EXAMPLES} />
                <p>
                    The profit per hour column divides the shown profit by the upgrade time. Mooshroom Cow has the best rate here because it needs only 12
                    hours, but its profit per upgrade is small. Among the multi-day upgrades, Crow and Glacite Golem both take 5 days, and Crow&apos;s bigger profit
                    gives it the better rate, even though its volume is lower. Check <Link href="/item/PET_CROW">the Crow item page</Link> or any of the linked pet pages for the
                    current price history before you commit. Check the <a href="https://hypixelskyblock.minecraft.wiki/w/Crow_Pet#Pet_Sitting">Crow upgrade table</a> and{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Parrot_Pet#Pet_Sitting">Parrot upgrade table</a> for their base timers.
                </p>

                <h2>Kat Flower and Kat Bouquet: when do time skips pay off?</h2>
                <p>
                    A Kat Flower skips one day and a Kat Bouquet skips five days. Elizabeth sells them for 500 and 2,500 Bits respectively. In the
                    November 2026 snapshot the <Link href="/item/KAT_FLOWER">Kat Flower</Link> cost about 700k coins and the{' '}
                    <Link href="/item/KAT_BOUQUET">Kat Bouquet</Link> about 3.0M, or 600k to 700k per day if you use the full skip. See the{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Kat_Flower">Kat Flower</a> and{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Kat_Bouquet">Kat Bouquet</a> shop entries.
                </p>
                <p>Compare the skip cost with what a day of your slot is worth:</p>
                <ul>
                    <li>
                        A pet that earns about 90k per hour is worth about 2.2M per day of slot time, so a skip at around 600k to 700k per day makes sense
                        if you can immediately start another flip. Recalculate with today&apos;s profit first: at 30k per hour a day is worth only
                        about 0.7M, which barely covers a Kat Flower at that price.
                    </li>
                    <li>
                        A pet that earns about 35k per hour is worth about 0.84M per day, so the margin of a skip is thin once you count the skip cost and price
                        movement.
                    </li>
                    <li>
                        A skip can increase earnings if you can use the freed slot for a profitable upgrade. Finishing earlier can also free your coins
                        sooner, so weigh that benefit against the skip cost.
                    </li>
                </ul>
                <p>
                    Check both items&apos; Auction House prices before buying and compare only the time you will actually save. Kat&apos;s Favorite
                    from the Kiwi Shard can already reduce the timer by up to 10%. See{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Kat#Duration">Kat&apos;s duration modifiers</a>.
                </p>

                <h2>Mayor and minister perks</h2>
                <p>
                    Mayor Aura&apos;s Fundraising perk, which made Kat upgrades cost 50% more coins, was removed in January 2026 (see the{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Candidate_Aura" target="_blank" rel="noopener noreferrer">
                        Candidate Aura wiki page
                    </a>
                    ). Check the sitting mayor&apos;s and minister&apos;s in-game perks, and use the actual Hire Kat quote for your budget.
                </p>

                <h2>Best Kat flips at the time of writing (November 2026)</h2>
                <p>
                    Epic to Legendary upgrades dominated the November 2026 sample, which fits the large gap between the two rarities. Mooshroom Cow had the best profit per hour but a small profit per upgrade, Crow led the multi-day upgrades on rate,
                    Turtle, Giraffe and Parrot showed large profits for long waits, and Glacite Golem had the highest volume among the long upgrades shown. Rare to
                    Epic flips such as Blue Whale and Tiger also showed margins in the millions at the time. Open the{' '}
                    <Link href="/kat">live Kat flips</Link> for today&apos;s order, and read{' '}
                    <Link href="/guides/best-item-to-flip-right-now">the best item to flip right now</Link> to compare with other flips.
                </p>

                <h2>Risks of Kat flips</h2>
                <ul>
                    <li>
                        <strong>Low volume:</strong> a pet with a handful of sales per day may sit unsold. The volume column above is the number to watch.
                    </li>
                    <li>
                        <strong>Price manipulation:</strong> a single high listing or a cheap, mislabelled pet can distort the median. Check recent sales on the
                        item page, not only the lowest or highest listing.
                    </li>
                    <li>
                        <strong>Prices moving during long upgrades:</strong> a 12 day wait gives the market time to change, and a patch can change the demand for
                        a pet. Do not put all your coins into one pet.
                    </li>
                    <li>
                        <strong>Forgotten pets:</strong> an upgrade you do not collect still ties up your Kat slot.
                    </li>
                </ul>
                <div className="alert alert-info my-4" role="note">
                    <strong>Stay within the rules:</strong> Hypixel prohibits macros and automation such as auto buying or auto relisting. Buy and list pets
                    yourself. See <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">Hypixel&apos;s SkyBlock rules</a>.
                </div>

                <h2>FAQ</h2>
                {FAQ.map(item => (
                    <div key={item.question}>
                        <h3>{item.question}</h3>
                        <p>{item.answer}</p>
                    </div>
                ))}

                <h2>Related guides and tools</h2>
                <ul>
                    <li>
                        <Link href="/kat">Live Kat flips</Link>
                    </li>
                    <li>
                        <Link href="/flipper">Auction flipper</Link>
                    </li>
                    <li>
                        <Link href="/guides/how-to-flip">How to flip</Link>
                    </li>
                    <li>
                        <Link href="/guides/best-item-to-flip">What is the best item to flip?</Link>
                    </li>
                    <li>
                        <Link href="/guides/npc-flipping-guide">NPC flipping guide</Link>
                    </li>
                    <li>
                        <Link href="/guides/safe-tracker-tools">Safe tracker tools</Link>
                    </li>
                </ul>

                <JsonLd data={structuredData} />
            </div>
        </div>
    )
}
