import Link from 'next/link'
import { Card, CardBody } from 'react-bootstrap'
import { getCanonicalUrl, getHeadMetadata } from '../../../utils/SSRUtils'
import styles from './guide.module.css'

export const metadata = getHeadMetadata(
    'Hypixel SkyBlock Minion Guide | First Setup, Storage and Slots',
    'Set up your first minion, check storage and unlock slots. Catch up on SkyBlock 0.28 fishing minions, Golden Hoppers and the Lazulian Brain.',
    undefined,
    [],
    'Hypixel SkyBlock Minion Guide',
    getCanonicalUrl('/guides/minions')
)

export default function MinionGuide() {
    return (
        <Card as="article" className={`${styles.guide} mx-auto mb-4`}>
            <CardBody className="p-md-4">
                <Link href="/guides">SkyBlock guides</Link>
                <h1 className="mt-2">Hypixel SkyBlock Minion Guide</h1>
                <p className="lead">
                    Your first minion can fill up in half an hour. Before you spend coins on fuel, use the <Link href="/minions">Minion Calculator</Link> to
                    check whether storage will last until you log back in.
                </p>

                <p>
                    Returning to an older island? <a href="#skyblock-0-28">See what changed for minions in SkyBlock 0.28</a>.
                </p>

                <h2 className="h4 mt-4">Start with the minion near Jerry</h2>
                <ol className="ps-4 d-grid gap-2">
                    <li>
                        Find the Tier I Cobblestone Minion on your Private Island. It places and breaks blocks even while you’re offline. Right-click it and
                        select the redstone torch to see its ideal 5 × 5 layout. Clear any obstructions if it complains about space.
                    </li>
                    <li>
                        Hover over the minion head to check its speed and storage. Click the chest to collect the cobblestone and Mining XP. Save the
                        cobblestone for your first upgrade.
                    </li>
                    <li>
                        Hover over the gold ingot to preview Tier II. Once you have <strong>160 cobblestone</strong> in your inventory, click the diamond to
                        upgrade. You can mine the rest yourself if you want to skip the wait.
                    </li>
                </ol>

                <figure className="border rounded p-3 p-md-4 my-4">
                    <h2 className="h4">What will you collect after one hour?</h2>
                    <p>Both tiers take 14 seconds to place a block and 14 more to break it. That’s about 128 cobblestone per hour, provided there’s room.</p>
                    <div className="d-flex justify-content-between">
                        <strong>Tier I</strong>
                        <span>64 of 64 stored</span>
                    </div>
                    <div className="d-flex rounded overflow-hidden text-center small fw-semibold mt-1 mb-3">
                        <span className="w-50 bg-success text-black py-2">30 min working</span>
                        <span className="w-50 bg-warning text-black py-2">30 min full</span>
                    </div>
                    <div className="d-flex justify-content-between">
                        <strong>Tier II</strong>
                        <span>≈ 128 of 192 stored</span>
                    </div>
                    <div className="rounded text-center small fw-semibold bg-success text-black py-2 mt-1">60 min working</div>
                    <figcaption className="mt-3 mb-0 small">
                        Starting empty with no bonuses, extra storage or upgrades, Tier I fills in 64 × 28 seconds, or 29 minutes 52 seconds. Tier II lasts
                        nearly 90 minutes at the same speed. Both will be full by morning.
                    </figcaption>
                </figure>

                <h2 className="h4">Choose your next upgrade</h2>
                <dl>
                    <dt>Your minion is full when you return</dt>
                    <dd>
                        Place a <a href="https://hypixelskyblock.minecraft.wiki/w/Minion_Storage">Minion Storage</a> chest beside the minion. For longer breaks,
                        a <a href="https://hypixelskyblock.minecraft.wiki/w/Super_Compactor_3000">Super Compactor 3000</a> turns eligible drops into enchanted
                        items. A regular Compactor makes blocks and won’t compress cobblestone.
                    </dd>
                    <dt>You want coins from overflow</dt>
                    <dd>
                        Use the Automated Shipping slot. A Golden Hopper sells overflow for 50% of NPC value and an Enchanted Golden Hopper pays 70%.{' '}
                        <a href="https://hypixelskyblock.minecraft.wiki/w/Automated_Shipping">Shipped drops</a> give you coins without skill XP or collection
                        credit.
                    </dd>
                    <dt>You still have empty slots when you collect</dt>
                    <dd>
                        Compare a faster tier with fuel. An <a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Lava_Bucket">Enchanted Lava Bucket</a>{' '}
                        adds 25% speed indefinitely. Enter 25 in the calculator’s speed boost field if that’s your only bonus. Check the new fill time before
                        buying.
                    </dd>
                </dl>

                <h2 className="h4 mt-4" id="skyblock-0-28">
                    What changed for minions in SkyBlock 0.28?
                </h2>
                <p>
                    If you last played before{' '}
                    <a href="https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/">
                        Hypixel’s 0.28 update
                    </a>
                    , check these changes before you copy an old setup.
                </p>
                <ul className="ps-4 d-grid gap-2">
                    <li>
                        <strong>Fishing.</strong> The old Fishing Minion became the Raw Cod Minion, listed as Cod in the calculator. For other collections,
                        choose the separate Raw Salmon, Pufferfish, Tropical Fish, Sponge or Squid minion. Lily Pad Collection I unlocks the Lily Pad Minion.
                    </li>
                    <li>
                        <strong>Sponge.</strong> An NPC now pays 20 coins per sponge, down from 50. It takes 160 sponge to make one Enchanted Sponge and 160 of
                        those to make one Enchanted Wet Sponge. Both recipes used to take 40. Recheck storage and hopper income with the new amounts.
                    </li>
                    <li>
                        <strong>Hoppers.</strong> The Budget Hopper became the Golden Hopper (Gold Ingot IV). The Enchanted Hopper became the Enchanted Golden
                        Hopper (Gold Ingot VIII).
                    </li>
                    <li>
                        <strong>Skill XP.</strong> Lapis Lazuli VI unlocks the Lazulian Brain. It consumes half the drops and awards double the usual skill XP
                        for that half. You’ll have fewer items to sell. The calculator’s XP ranking doesn’t include this upgrade.
                    </li>
                    <li>
                        <strong>Wolf Slayer.</strong> The new Sven Minion produces leather, mutton and gold ingots. Leave room for all three drops when planning
                        storage.
                    </li>
                </ul>

                <h2 className="h4 mt-4">Unlock more minion slots</h2>
                <p>
                    Your co-op starts with five slots. Run <code>/craftedminions</code> to see which types and tiers you’ve crafted together. The first five
                    unique crafts unlock a sixth slot. Cobblestone I and II count separately, while five copies of Tier I count once.
                </p>
                <p>
                    If Cobblestone I is missing, unlock Cobblestone Collection I and put a wooden pickaxe in the center of the crafting grid with 10 cobblestone
                    in each surrounding slot. Check other missing Tier I recipes before spending heavily on one high tier.
                </p>

                <h2 className="h4 mt-4">Compare minions for your schedule</h2>
                <p>
                    Start with plain minions and your usual time between visits. In the calculator, set a budget per minion, then try enabling the Super
                    Compactor 3000. Check which rows still say <strong>Fills before collection</strong>.
                </p>
                <form action="/minions" method="get" className="row g-2 align-items-end mb-3">
                    <input type="hidden" name="compaction" value="false" />
                    <div className="col-md">
                        <label className="form-label" htmlFor="offlineHours">
                            Hours between collections
                        </label>
                        <input className="form-control" id="offlineHours" name="offlineHours" type="number" min="0.25" step="any" defaultValue="24" required />
                    </div>
                    <div className="col-md">
                        <label className="form-label" htmlFor="objective">
                            Rank by
                        </label>
                        <select className="form-select" id="objective" name="objective" defaultValue="coins">
                            <option value="coins">Coins per day</option>
                            <option value="experience">Skill XP per day</option>
                        </select>
                    </div>
                    <div className="col-md-auto">
                        <button className="btn btn-primary w-100" type="submit">
                            Open Minion Calculator
                        </button>
                    </div>
                </form>
                <p>
                    <strong>NPC or Bazaar?</strong> An NPC pays 160 coins for 160 <Link href="/item/COBBLESTONE">cobblestone</Link> or one{' '}
                    <Link href="/item/ENCHANTED_COBBLESTONE">enchanted cobblestone</Link>. Compare the Bazaar payout after fees for the form you actually have.
                    If a sell offer would pay 180 coins after fees, waiting for it to fill earns you 20 extra coins per batch.
                </p>
                <p>
                    Check <strong>Requires</strong> and <strong>Unpriced</strong> for missing costs. Include any extra storage, upgrades and fuel in your total.
                    Use the <Link href="/guides/optimal-minion-setups">minion payback guide</Link> to decide whether to repeat the setup across your island.
                </p>

                <h2 className="h4 mt-4">Check the minions on your island</h2>
                <p>
                    Open the <Link href="/minions">Minion Calculator</Link> and choose <strong>Suggest upgrades</strong>. Enter your tier, fuel, both upgrade
                    slots and hopper to compare individual changes by extra coins per hour and payback time.
                </p>
                <p>
                    With SkyCofl Premium and a verified Minecraft account, run <code>/cofl optimize</code> in the mod to turn on the{' '}
                    <Link href="/guides/money-making-methods#cofl-optimize">profit advisor</Link>. Open each minion’s menu once so the advisor can see its tier,
                    fuel and upgrades. Reopen the menu after making changes.
                </p>
                <p>
                    Run <code>/cofl op</code> to review the plan in chat. Check <strong>Investments</strong> for suggested changes. The advisor assumes you
                    collect every 12 hours. If you only visit once a day, use 24 hours in the calculator and check storage before buying.
                </p>

                <footer className="border-top pt-3 small">
                    See the Hypixel SkyBlock Wiki for the <a href="https://hypixelskyblock.minecraft.wiki/w/Minions">minion menu and slot milestones</a> and{' '}
                    <a href="https://hypixelskyblock.minecraft.wiki/w/Cobblestone_Minion">Cobblestone Minion tier stats</a>.
                </footer>
            </CardBody>
        </Card>
    )
}
