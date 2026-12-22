import { Metadata } from 'next'
import Link from 'next/link'
import { getCanonicalUrl, getHeadMetadata } from '../../../utils/SSRUtils'
import { JsonLd } from '../../../components/JsonLd/JsonLd'

const LAST_UPDATED_ISO = '2026-12-20'
const LAST_UPDATED_LABEL = 'December 20, 2026'

const TITLE = 'Hypixel Skyblock Money Making by Stage 2027: Early, AFK, Endgame'
const DESCRIPTION =
    'Best Hypixel Skyblock money making methods by stage in 2027: early game with no coins, AFK and passive coins per day, Ironman and endgame profit per hour.'
const KEYWORDS = [
    'best money making methods 2027',
    'money making methods coins per hour',
    'early game money making',
    'AFK money making',
    'passive money making',
    'ironman money making',
    'Kuudra profit per hour',
    'money making without flipping'
]

export const metadata: Metadata = getHeadMetadata(TITLE, DESCRIPTION, undefined, KEYWORDS, TITLE, getCanonicalUrl('/guides/money-making-methods-by-stage'))

type Method = {
    slug: string
    name: string
    rate: string
    hours: string
    contributors: number
    note: string
}

const EARLY_GAME: Method[] = [
    { slug: 'arachne', name: 'Arachne', rate: '~6.3M', hours: '24', contributors: 89, note: 'The estimate assumes a group hosting the stronger boss and a top-five damage finish. Soul String can be sold to NPCs.' },
    { slug: 'garden-visitors', name: 'Garden Visitors', rate: '~2.0M', hours: '236', contributors: 315, note: 'SkyBlock Level 5. Visitors consume crops in exchange for rewards such as Copper and Garden XP.' },
    { slug: 'wheat-farming', name: 'Wheat Farming', rate: '~5.3M', hours: '43', contributors: 98, note: 'SkyBlock Level 5 to unlock the Garden' },
    { slug: 'mithril-mining', name: 'Mithril Mining', rate: '~3.1M', hours: '723', contributors: 570, note: 'Mining XII and Rhys’s quest for the Dwarven Mines' },
    { slug: 'mushroom-farming', name: 'Mushroom Farming', rate: '~12.3M', hours: '109', contributors: 122, note: 'Garden IX, with rates dependent on gear' },
    { slug: 'sugar-cane-farming', name: 'Sugar Cane Farming', rate: '~14.9M', hours: '52', contributors: 116, note: 'Garden V, with rates dependent on gear' },
    { slug: 'ender-nodes', name: 'Ender Nodes', rate: '~2.5M', hours: '13', contributors: 64, note: 'Combat XII for The End' },
    { slug: 'f4', name: 'Dungeon F4', rate: '~1.8M', hours: '41', contributors: 173, note: 'Combat XV, Catacombs IX and a Floor III clear' }
]

const MID_GAME: Method[] = [
    { slug: 'glacite-mineshafts', name: 'Glacite Mineshafts', rate: '~61.5M', hours: '623', contributors: 446, note: 'Heart of the Mountain VII and access to the Glacite Tunnels' },
    { slug: 'fig-foraging', name: 'Fig Foraging', rate: '~12.8M', hours: '223', contributors: 288, note: 'Foraging XII for Galatea' },
    { slug: 'coal-mining', name: 'Coal Mining', rate: '~33.7M', hours: '91', contributors: 145, note: 'Mining XII and Heart of the Mountain IV for the Crystal Hollows' },
    { slug: 'flint-mining', name: 'Flint Mining', rate: '~35.7M', hours: '26', contributors: 48, note: 'Check the smaller sample and current Enchanted Flint price' },
    { slug: 'cactus-farming', name: 'Cactus Farming', rate: '~13.7M', hours: '7', contributors: 51, note: 'Garden VII. The sample is small and the rate depends on gear.' },
    { slug: 'automaton', name: 'Automaton', rate: '~16.9M', hours: '19', contributors: 91, note: 'Mining XII and Heart of the Mountain IV for the Crystal Hollows' },
    { slug: 'revenant-slayer', name: 'Revenant Slayer', rate: '~6.8M', hours: '100', contributors: 191, note: 'Start with a boss tier you can clear consistently and account for quest fees' },
    { slug: 'tarantula-slayer', name: 'Tarantula Slayer', rate: '~14.7M', hours: '113', contributors: 122, note: 'Revenant Horror Tier II clear' },
    { slug: 'sven-slayer', name: 'Sven Slayer', rate: '~27.1M', hours: '403', contributors: 254, note: 'Tarantula Broodfather Tier II clear' }
]

const ENDGAME: Method[] = [
    { slug: 'kuudra-t5', name: 'Kuudra T5 (Infernal)', rate: '~97.3M', hours: '16', contributors: 29, note: 'Combat XXII, Fiery clear and 12,000 faction reputation' },
    { slug: 'x-y-and-z-mystic-marsh', name: 'X, Y and Z (Mystic Marsh)', rate: '~15.3M', hours: '3', contributors: 8, note: 'Combat XXII. The very small sample gives a noisy estimate.' },
    { slug: 'moonglade-sea-creatures-hunting', name: 'Moonglade Sea Creatures (Hunting)', rate: '~15.4M', hours: '38', contributors: 75, note: 'Foraging XII and Fishing XX' },
    { slug: 'm7', name: 'Dungeon M7', rate: '~20.2M', hours: '214', contributors: 118, note: 'Combat XV, Catacombs XXXVI and a Master Mode Floor VI clear' },
    { slug: 'blaze-slayer', name: 'Blaze Slayer', rate: '~42.1M', hours: '150', contributors: 133, note: 'Combat XXII and a Voidgloom Seraph Tier III clear' }
]

const FAQ: { question: string; answer: string }[] = [
    {
        question: 'Which money making method is best for my stage?',
        answer: 'Early on, start with Garden wheat or Ender Nodes. Arachne can also work if you can contribute enough damage for loot. Try coal mining or cactus farming in the mid game. For late game, compare Glacite Mineshafts, Kuudra T5, M7 and Blaze Slayer using both the rate and sample size. Check the live ranking at sky.coflnet.com/tasks for current values.'
    },
    {
        question: 'What is the best way to make money with no coins?',
        answer: 'Harvest Hub wheat right away and sell it to an NPC, then move to the Garden from SkyBlock level 5. Arachne groups and low-cost mining such as mithril are next. Empty Chum Buckets and Ender Nodes are further early options.'
    },
    {
        question: 'What are the best AFK money making methods?',
        answer: 'Minions, the Greenhouse and the Forge are the usual passive choices, and the Experimentation Table is a daily, low effort activity. Hypixel allows standing still or using an AFK pool on your own island, but forbids macros and autoclickers.'
    },
    {
        question: 'Can I make money in Skyblock without flipping?',
        answer: 'Yes. Farming, mining, slayers, dungeons, fishing and Kuudra all pay from loot you collect yourself. Many drops can be sold to NPCs, which also works on Ironman.'
    },
    {
        question: 'Are the coins per hour values net profit?',
        answer: 'They estimate the value of loot and may already subtract tracked or modeled costs, such as Kuudra keys and paid dungeon chests. Check the breakdown before accounting for any remaining costs or taxes.'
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

function MethodTable({ methods }: { methods: Method[] }) {
    return (
        <div className="table-responsive">
            <table className="table table-striped">
                <thead>
                    <tr>
                        <th>Method</th>
                        <th>Estimated coins/hour</th>
                        <th>Tracked hours</th>
                        <th>Contributors</th>
                        <th>Requirement or note</th>
                    </tr>
                </thead>
                <tbody>
                    {methods.map(method => (
                        <tr key={method.slug}>
                            <td>
                                <Link href={`/tasks/${method.slug}`}>{method.name}</Link>
                            </td>
                            <td>{method.rate}</td>
                            <td>{method.hours}</td>
                            <td>{method.contributors}</td>
                            <td>{method.note}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default function MoneyMakingMethodsByStagePage() {
    return (
        <div className="d-flex justify-content-center">
            <div style={{ maxWidth: 900 }}>
                <h1>Hypixel Skyblock Money Making by Stage 2027: Early Game, AFK, Ironman &amp; Endgame</h1>

                <p className="text-muted small mb-4">
                    Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                </p>

                <p>
                    There is no single best money making method in Hypixel Skyblock. The right one depends on how far you are, how much effort you want to put in, and
                    whether you play Ironman. This guide sorts the best money making methods for 2027 by stage and links each one to the{' '}
                    <Link href="/tasks">live money making ranking</Link>, where the coins per hour are recalculated from current prices. For a broader comparison
                    including flipping, see the <Link href="/guides/money-making-methods">complete money making methods comparison</Link>.
                </p>

                <div className="alert alert-info my-4" role="note">
                    <strong>Numbers in this guide are a snapshot.</strong> Values are rounded from the December 20, 2026 SkyCofl community estimates and include some tracked or modeled costs. The linked <Link href="/tasks">live tasks page</Link> is the source of truth.
                </div>

                <h2>Short answer: which method fits your stage?</h2>
                <div className="table-responsive">
                    <table className="table table-striped">
                        <thead>
                            <tr>
                                <th>Your situation</th>
                                <th>Start here</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Early game, no coins</td>
                                <td>
                                    <Link href="/tasks/wheat-farming">Wheat</Link>, <Link href="/tasks/arachne">Arachne</Link>,{' '}
                                    <Link href="/tasks/garden-visitors">Garden Visitors</Link>, <Link href="/tasks/mithril-mining">Mithril</Link>
                                </td>
                            </tr>
                            <tr>
                                <td>Mid game, want steady coins</td>
                                <td>
                                    <Link href="/tasks/glacite-mineshafts">Glacite Mineshafts</Link>, <Link href="/tasks/coal-mining">coal</Link>,{' '}
                                    <Link href="/tasks/cactus-farming">cactus</Link>
                                </td>
                            </tr>
                            <tr>
                                <td>Endgame, compare high-investment methods</td>
                                <td>
                                    <Link href="/tasks/kuudra-t5">Kuudra T5</Link>, <Link href="/tasks/m7">M7</Link>,{' '}
                                    <Link href="/tasks/blaze-slayer">Blaze Slayer</Link>
                                </td>
                            </tr>
                            <tr>
                                <td>AFK, low effort, passive</td>
                                <td>
                                    Minions, Greenhouse, Forge, <Link href="/tasks/experimentation-table">Experimentation Table</Link>
                                </td>
                            </tr>
                            <tr>
                                <td>Ironman or no flipping</td>
                                <td>
                                    NPC-sellable loot such as <Link href="/tasks/arachne">Arachne</Link> Soul String
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h2>Early game money making with no coins</h2>
                <p>
                    Beginner money making methods should need little gear and no starting capital. These are examples with community data. The rates combine players with different gear:
                </p>
                <MethodTable methods={EARLY_GAME} />
                <p>
                    Harvest wheat in the Hub right away and sell it to an NPC for your first coins. At SkyBlock Level 5, talk to Sam to unlock the Garden. Wheat is the first crop. Sugar Cane unlocks at Garden V and Mushroom at Garden IX. <a href="https://hypixelskyblock.minecraft.wiki/w/The_Garden">Garden unlocks</a>. If you have no coins at all, also read{' '}
                    <Link href="/guides/how-to-start-flipping-with-no-money">how to start flipping with no money</Link> and{' '}
                    <Link href="/guides/starter-items-under-10m">starter items under 10M</Link>. Use low dungeon floors such as F4 to progress the Catacombs, and compare what you actually earn with a farming or mining session. <a href="https://hypixelskyblock.minecraft.wiki/w/Catacombs">Catacombs progression</a>
                </p>

                <h3>Ender Nodes and Empty Chum Buckets</h3>
                <p>
                    Both methods have task pages. Ender Nodes has community data in the December snapshot. The Chum Bucket estimate is formula-based, so check the current prices before crafting.
                </p>
                <ul>
                    <li>
                        <strong><Link href="/tasks/empty-chum-buckets">Chum Buckets</Link>:</strong> At Farming V, go to the Mushroom Desert and break
                        mushrooms with particles in the Glowing Mushroom Cave. Moby sells an empty bucket for 8 Glowing Mushrooms and 2,000 coins.
                        Once the Bazaar opens at SkyBlock Level 7, compare selling the empty bucket with crafting it with 10 Chum and selling a Full Chum Bucket.
                        Count the value of the mushrooms if you could sell them separately.
                        {' '}<a href="https://hypixelskyblock.minecraft.wiki/w/Mushroom_Desert">Mushroom Desert access</a>
                        {' '}· <a href="https://hypixelskyblock.minecraft.wiki/w/Glowing_Mushroom">Glowing Mushroom collection</a>
                        {' '}· <a href="https://hypixelskyblock.minecraft.wiki/w/Chum_Bucket">Chum Bucket recipe</a>
                    </li>
                    <li>
                        <strong><Link href="/tasks/ender-nodes">Ender Nodes</Link>:</strong> needs Combat 12 and a pickaxe. Mine the particle-emitting blocks in The End, then sell Grand Experience Bottles
                        and enchanted materials on the Bazaar. NPCs pay 5,000 coins for spare Ender Gauntlets.{' '}
                        <a href="https://hypixelskyblock.minecraft.wiki/w/Ender_Node">Ender Node drops</a> ·{' '}
                        <a href="https://hypixelskyblock.minecraft.wiki/w/Ender_Gauntlet">Ender Gauntlet sale price</a>
                    </li>
                </ul>

                <h2>Mid game money making methods</h2>
                <p>
                    Once you have mining and farming upgrades, compare your mining route and Garden crops. Slayers need a combat setup that can clear the tier consistently, and rare drops can swing profit.
                </p>
                <MethodTable methods={MID_GAME} />
                <p>
                    Flint mining in the Spider&apos;s Den has no hard requirement, but its value rests on few contributors and most of it comes from Enchanted Flint, so check that price first. The Crystal Hollows requires Heart of the Mountain IV. <a href="https://hypixelskyblock.minecraft.wiki/w/Crystal_Hollows">Crystal Hollows access</a>. For coal and gemstone mining the payout depends heavily on Mining Speed and Fortune. After the 0.27.3 patch many
                    gemstone NPC sell prices were raised, so compare the NPC payout with the Bazaar before selling. <a href="https://hypixel.net/threads/hypixel-skyblock-0-27-3-magic-find-rework-accessory-bag-revamp-and-more.6169127/">Hypixel 0.27.3 patch notes</a>
                </p>

                <h2>Endgame profit per hour: Kuudra, M7 and Blaze Slayer</h2>
                <p>
                    These methods call for higher unlocks or specialized setups. Check the sample and costs as well as the headline rate:
                </p>
                <MethodTable methods={ENDGAME} />

                <h3>Kuudra profit per hour and key costs</h3>
                <p>
                    The <Link href="/tasks/kuudra-t5">Kuudra T5 profit per hour</Link> already includes a modeled key cost. The <Link href="/tasks/m7">M7 breakdown</Link> also deducts tracked chest fees and Kismet Feathers. Check what each estimate includes before accounting for any remaining costs, and compare the loot you can sell with what you spend opening chests. <a href="https://hypixelskyblock.minecraft.wiki/w/Kuudra">Kuudra tiers and reward chests</a>
                </p>

                <h3>How much data sits behind each value</h3>
                <p>
                    The December 20 estimate for Kuudra T5 used about 16 tracked hours from 29 contributors, and Mystic Marsh X, Y and Z used roughly three hours. M7 and Blaze Slayer draw on larger samples. A rare drop can dominate a short sample. Open each task page to check the latest sample before buying gear.
                </p>

                <p>
                    <Link href="/tasks/lunar-moth-trapping">Lunar Moth Trapping</Link> uses a baited trap in the Garden. The December 20 sample was around −1.3M coins per hour across eight contributors after bait costs. Check the value of the bait and the drops before investing in traps.
                </p>

                <h2>AFK, low effort and passive money making (coins per day)</h2>
                <p>
                    For AFK and passive money making, think in coins per day rather than per hour. The usual options:
                </p>
                <ul>
                    <li>
                        <strong>Minions:</strong> collect on login. See <Link href="/guides/optimal-minion-setups">optimal minion setups</Link> for the best
                        configurations.
                    </li>
                    <li>
                        <strong>Greenhouse:</strong> crops grow while you are offline. An earlier community estimate put three regularly harvested plots at 20–25M coins per day. Treat that as a target to test. Record a full day of harvests and subtract the cost of the inputs for your mutations. Complete the Carpenter’s visitor offer at Garden VII to unlock it. <a href="https://hypixel.net/threads/hypixel-skyblock-0-24-the-greenhouse.6027542/">Hypixel Greenhouse update</a> · <Link href="/guides/greenhouse-guide">Greenhouse guide</Link>
                    </li>
                    <li>
                        <strong>Forge:</strong> queue recipes from Heart of the Mountain II and sell the output. Profit depends on current prices and sale volume, so check before tying up coins. <a href="https://hypixelskyblock.minecraft.wiki/w/The_Forge">Forge recipes</a>
                    </li>
                    <li>
                        <strong>Experimentation Table:</strong> a daily, low effort activity on your private island (needs Enchanting X) that the{' '}
                        <Link href="/tasks/experimentation-table">live task</Link> valued at roughly 16M per tracked hour in the December snapshot. Charges regenerate 24 hours after the
                        last one is used, so compare proceeds per charge. <a href="https://hypixelskyblock.minecraft.wiki/w/Experimentation_Table">Experimentation Table</a>
                    </li>
                    <li>
                        <strong>Matriarch <Link href="/tasks/heavy-pearls">Heavy Pearls</Link>:</strong> a short Crimson Isle daily. A baseline run gives
                        three pearls, worth roughly 974,000 coins before tax at the December 20 best buy order of 324,640 coins per pearl. Use the current
                        Bazaar price if your profile can trade. <a href="https://hypixelskyblock.minecraft.wiki/w/The_Matriarch">Matriarch daily collection</a>
                        {' '}· <a href="https://api.hypixel.net/v2/skyblock/bazaar">Hypixel Bazaar data</a>
                    </li>
                </ul>
                <div className="alert alert-info my-4" role="note">
                    <strong>Hypixel rule:</strong> standing still or using an AFK pool on your private or co-op island is allowed with an active, open Minecraft window. Macros, autoclickers and using objects to
                    hold inputs down are prohibited. Only farm in ways that follow the{' '}
                    <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules" target="_blank" rel="noopener noreferrer">
                        official SkyBlock rules
                    </a>
                    .
                </div>

                <h2>Money making without flipping, and Ironman</h2>
                <p>
                    Everything in the tables above pays from loot you collect yourself, so none of it requires flipping. If you also want to try flipping later, see{' '}
                    <Link href="/guides/is-flipping-worth-it">is flipping worth it</Link> and the <Link href="/guides/npc-flipping-guide">NPC flipping guide</Link>.
                </p>
                <p>
                    <strong>Ironman money making</strong> relies on loot you can sell to NPCs. Ironman restricts trade to co-op members.
                    The Bazaar allows Booster Cookie purchases and the Auction House is limited to cosmetics. NPCs pay 2,500 coins per Arachne Soul String
                    since the 0.27.3 update, so 400 strings sell for 1M coins. Crops can also be sold to NPCs.{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Ironman">Ironman restrictions</a> ·{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Soul_String">Soul String sale price</a>
                </p>

                <h2>How the live coins per hour is measured</h2>
                <p>
                    The values on <Link href="/tasks">sky.coflnet.com/tasks</Link> come from community-tracked SkyCofl mod data. Drops collected by players doing a
                    method are valued at current Bazaar and Auction House prices, and every task page shows the tracked hours and the number of contributors so you
                    can judge how reliable a value is. Formula estimates use expected drop rates and prices when community coverage is thin.
                </p>
                <h3>Check your own rate</h3>
                <p>
                    Your gear and Fortune decide your real rate. The <strong>/cofl task</strong> command in the SkyCofl mod lists task estimates based on your profile and recent tracked activity. For a quick manual check: time a 20-minute run, value the drops at the price you can actually sell them for, subtract costs such as keys,
                    bait, fuel and tax, then multiply by three. Task pages also list steps, requirements, drops and the best zones for each method. Signed-in users see gear setups on
                    them; cost and payback numbers need Premium (endgame gear Premium+).
                </p>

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
                        <Link href="/tasks">Live money making methods ranking</Link>
                    </li>
                    <li>
                        <Link href="/guides/money-making-methods">Best money making methods comparison</Link>
                    </li>
                    <li>
                        <Link href="/guides/optimal-minion-setups">Optimal minion setups</Link>
                    </li>
                    <li>
                        <Link href="/guides/greenhouse-guide">Greenhouse guide</Link>
                    </li>
                    <li>
                        <Link href="/flipper">Auction flipper</Link> and <Link href="/bazaar">Bazaar</Link>
                    </li>
                </ul>

                <JsonLd data={structuredData} />
            </div>
        </div>
    )
}
