import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Best Money Making Methods in Hypixel Skyblock 2027 | Complete Comparison Guide",
    "Complete comparison of major SkyBlock money-making methods: flipping, farming, slaying, mining, fishing, dungeons, minions, and more. Includes coins/hour estimates with links to live rates, example budgets, entry requirements and the SkyCofl profit advisor.",
    undefined,
    [],
    "Hypixel SkyBlock Money Making Methods for 2027",
    getCanonicalUrl('/guides/money-making-methods')
);

export default function MoneyMakingMethodsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Best Money Making Methods in Hypixel Skyblock (2027)</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                <strong>Not all grinding is created equal.</strong> In Hypixel Skyblock, your coin-per-hour, time investment, and barrier to entry vary wildly depending on your method. <strong>Bazaar flipping can fit around other activities,</strong> but farming, slaying, mining, fishing, and other methods each have their place depending on your stage and goals. This guide compares ways to earn actively, trade or set up passive income.
                            </CardText>
                            <div className="alert alert-info my-3" role="note">
                                <strong>See live coins/hour:</strong> use community samples and formula estimates to compare what each method can earn. The <Link href="/tasks">live money making methods list</Link> shows coins/hour, contributor counts and zones. Looking for a method for your stage (early game, AFK, Ironman or endgame)? See{" "}
                                <Link href="/guides/money-making-methods-by-stage">money making methods by stage</Link>.
                            </div>
                            <CardText>
                                <strong>Use the SkyCofl mod to review recorded results.</strong> Use <strong>/cofl profit</strong> for tracked auction flips, <strong>/cofl bz history</strong> for tracked Bazaar trades and <strong>/cofl task</strong> for activity estimates. Not sure what to do next? <strong>/cofl optimize</strong> (alias <strong>/cofl op</strong>) is a personal profit advisor that tells you what to do next (see <a href="#cofl-optimize">the section below</a>).
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Money Making Methods Comparison Chart</CardTitle>
                            <CardText>
                                The budgets and time blocks are examples. Linked activity estimates use the January 2, 2027 community snapshot unless marked as variable. Rates depend on gear, luck and price. Some task estimates already include costs, such as paid dungeon chests and Kuudra keys. <Link href="/guides/money-making-methods-by-stage">Sample sizes and cost breakdowns</Link>
                            </CardText>
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Method</th>
                                            <th>Coins/Hour (estimate)</th>
                                            <th>Example Budget</th>
                                            <th>Example Time Block</th>
                                            <th>Barrier to Entry</th>
                                            <th>Scalability</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td><strong>Bazaar Flipping</strong></td>
                                            <td>Scales with capital*</td>
                                            <td>1M–50M</td>
                                            <td>5–15 min</td>
                                            <td>SkyBlock Level 7</td>
                                            <td>High where orders fill at larger sizes</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Farming (crops)</strong></td>
                                            <td><Link href="/tasks/wheat-farming">~5.1M for Garden wheat</Link></td>
                                            <td>Starter tools</td>
                                            <td>20–40 min</td>
                                            <td>SkyBlock Level 5 for the Garden</td>
                                            <td>Moderate (limited by farming gear and garden)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Slaying (Revenant/Tarantula)</strong></td>
                                            <td><Link href="/tasks/revenant-slayer">~11.1M Revenant</Link> · <Link href="/tasks/tarantula-slayer">~10.9M Tarantula</Link></td>
                                            <td>20M–100M (gear)</td>
                                            <td>30–60 min</td>
                                            <td>Moderate</td>
                                            <td>Moderate (skill + RNG dependent)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Mining (Mithril/Gemstones)</strong></td>
                                            <td><Link href="/tasks/mithril-mining">~2.3M for mithril</Link></td>
                                            <td>Pickaxe and upgrades</td>
                                            <td>30–90 min</td>
                                            <td>Mining XII and Rhys&rsquo;s quest for the Dwarven Mines</td>
                                            <td>Moderate (plateaus with gear)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Fishing (Lava/Frozen)</strong></td>
                                            <td><Link href="/tasks/winter-fishing">~11.7M for winter fishing</Link></td>
                                            <td>Rod and bait</td>
                                            <td>30–60 min</td>
                                            <td>Depends on location and rod. Winter fishing only works while Jerry&rsquo;s Workshop is open</td>
                                            <td>Moderate</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Dungeons (M7)</strong></td>
                                            <td><Link href="/tasks/m7">~21.3M for M7</Link></td>
                                            <td>100M+ (gear)</td>
                                            <td>60–120 min</td>
                                            <td>High</td>
                                            <td>High (team scaling)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Foraging (fig)</strong></td>
                                            <td><Link href="/tasks/fig-foraging">~12.5M</Link></td>
                                            <td>Axe and upgrades</td>
                                            <td>One route or contest</td>
                                            <td>Foraging XII for Galatea</td>
                                            <td>Depends on gear and log prices</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Kuudra (Infernal)</strong></td>
                                            <td><Link href="/tasks/kuudra-t5">Depends on the run</Link></td>
                                            <td>Gear, keys and materials</td>
                                            <td>One or more runs</td>
                                            <td>Fiery clear and 12,000 faction reputation</td>
                                            <td>Depends on party speed and loot</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Minions (passive)</strong></td>
                                            <td>Varies a lot**</td>
                                            <td>50M–500M</td>
                                            <td>5 min (collect)</td>
                                            <td>Moderate</td>
                                            <td>Medium (capped by minion slots)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Craft Flipping</strong></td>
                                            <td>Varies***</td>
                                            <td>5M–100M</td>
                                            <td>10–30 min</td>
                                            <td>Moderate</td>
                                            <td>Medium to high (limited by available crafts)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <CardText className="text-muted small">
                                Figures are rough estimates and shift with updates and market conditions. <br />
                                * Flipping income depends on capital and spreads; see <Link href="/bazaar">Bazaar Flips</Link> for current margins. <br />
                                ** Minion income depends on minion types, tiers, fuel and how many slots you have; see <Link href="/guides/optimal-minion-setups">Optimal Minion Setups</Link>. <br />
                                *** Craft flipping profits depend on market spreads and are highly variable; see <Link href="/crafts">Craft Flips</Link>.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Deep Dive: Each Money-Making Method</CardTitle>

                            <CardTitle as="h4">🎯 Bazaar Flipping (orders can fill while you play)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> At SkyBlock Level 7, a trading profile can place orders while doing other activities. Increase order size when smaller batches finish reliably, since prices can move while your coins are tied up.
                            </CardText>
                            <CardText>
                                <strong>How it works:</strong> Place a buy order and then list the filled items as a sell offer. Subtract the tax from the sale proceeds and subtract what you paid to get net profit. The base tax is 1.25%, and the Community Shop upgrade can lower it to 1%. <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar mechanics</a>
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> Budget 5–15 minutes to check orders or use <strong>/cofl bazaar</strong>. Fill times depend on the queue and demand.
                            </CardText>
                            <CardText>
                                <strong>Why most players miss it:</strong> New traders see the time spent and think "that's not work." Waiting orders still earn coins while you do something else, which is hard to beat for time spent.
                            </CardText>
                            <CardText>
                                <strong>SkyCofl advantage:</strong> Use <strong>/cofl bazaar</strong> in-game to see current bazaar flips. Use <Link href="/bazaar">Bazaar Flips</Link> to compare listed opportunities. Use <strong>/cofl bz history</strong> to review completed trades the mod tracked.
                            </CardText>
                            <CardText>
                                👉 <Link href="/guides/is-flipping-worth-it">Is Flipping Worth It? (ROI Analysis)</Link> | <Link href="/guides/how-to-flip">How to Flip: Step-by-Step</Link> | <Link href="/guides/best-item-to-flip-right-now">Best Item to Flip RIGHT NOW</Link>
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🌾 Farming (Best for low capital)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Wheat is accessible with starter tools, gives Farming XP and can be sold to NPCs or through the Bazaar. <a href="https://hypixelskyblock.minecraft.wiki/w/The_Garden">Garden unlocks</a>
                            </CardText>
                            <CardText>
                                <strong>Best crops by profitability:</strong> Crop prices change with updates and demand, so compare the current sell prices on the <Link href="/bazaar">bazaar page</Link> before picking a crop. Low-margin crops are still fine when you farm for XP.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 20–40 minutes of active farming per session, though parts of it are low effort with proper setups.
                            </CardText>
                            <CardText>
                                <strong>Profitability ceiling:</strong> Farming has diminishing returns. Compare your current crop output with the likely improvement from a Fortune upgrade to estimate its payback.
                            </CardText>
                            <CardText>
                                <strong>SkyCofl integration:</strong> Compare <Link href="/tasks/wheat-farming">the wheat task estimate</Link> with your own yield and net sale proceeds.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">⚔️ Slaying (Best for active combat)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Solid coins/hour with good gear, combat XP and valuable drops.
                            </CardText>
                            <CardText>
                                <strong>Capital requirement:</strong> A 20M–100M gear budget may suit some players and tiers. Start at a tier you can clear consistently and leave coins for quest fees. <a href="https://hypixelskyblock.minecraft.wiki/w/Slayer">Slayer requirements</a>
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> A 30–60 minute session gives you several runs to record quest costs and routine drops.
                            </CardText>
                            <CardText>
                                <strong>Variance:</strong> RNG dependent. Great loot days vs. dry streaks. Combine Slayer with another method if you want steadier proceeds.
                            </CardText>
                            <CardText>
                                <strong>Compare to flipping:</strong> Slaying uses combat gear and quest fees. Flipping ties capital up in the order book.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">⛏️ Mining (Good for new players)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Start with accessible ores to build Mining XP, then use commissions to progress through Heart of the Mountain.
                            </CardText>
                            <CardText>
                                <strong>Best to mine:</strong> Compare mithril in the Dwarven Mines with gemstones once the Crystal Hollows opens at Heart of the Mountain IV. <a href="https://hypixelskyblock.minecraft.wiki/w/Crystal_Hollows">Crystal Hollows requirements</a>
                            </CardText>
                            <CardText>
                                <strong>Profitability:</strong> Your Mining Speed, Fortune and tool affect how much you gather. Gemstone mining also depends on stats such as Pristine.
                            </CardText>
                            <CardText>
                                <strong>Why miners should flip:</strong> Once you have some coins, you can test Bazaar orders between mining sessions and compare the results.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🎣 Fishing (Best for chill gameplay)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Start with a rod for your area and build Fishing XP while collecting loot.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> Try an active 30–60 minute session. Include bait, catching and time spent killing sea creatures.
                            </CardText>
                            <CardText>
                                <strong>Profitability:</strong> Depends on gear, location and drops. <a href="https://hypixelskyblock.minecraft.wiki/w/Fishing">Fishing mechanics</a>
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🏰 Dungeons (Best for endgame teams)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> A party that clears consistently can earn from reward chests and valuable drops.
                            </CardText>
                            <CardText>
                                <strong>Barrier to entry:</strong> M7 is the final Master Mode floor. It requires Catacombs XXXVI and a Master Mode Floor VI clear. Budget for gear your party can clear with and keep enough coins for reward chests. <a href="https://hypixelskyblock.minecraft.wiki/w/Catacombs">Catacombs progression</a>
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> Use a 60–120 minute session as one example for comparing multiple runs.
                            </CardText>
                            <CardText>
                                <strong>Variance:</strong> Profit per run can swing with rare drops. Compare sale proceeds with chest costs and any rerolls.
                            </CardText>
                            <CardText>
                                <strong>Reality check:</strong> Dungeons suit players with strong gear and a team. If you are starting out, use lower floors for Catacombs progression.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🤖 Minions (Best for long-term passive income)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Mostly passive: collect when storage fills, with little active play once set up.
                            </CardText>
                            <CardText>
                                <strong>Limits:</strong> You start with 5 minion slots and can reach 33 by crafting unique minion tiers and unlocking
                                Community Shop upgrades. Scale production with tiers, fuel and storage. <a href="https://hypixelskyblock.minecraft.wiki/w/Minions">Minion slots and upgrades</a>
                            </CardText>
                            <CardText>
                                <strong>Capital requirement:</strong> A 50M–500M setup is an upgrade example. Start with the slots and minions you already own and compare the payback of specific upgrades.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> A few minutes per collection. Check how long your storage takes to fill.
                            </CardText>
                            <CardText>
                                <strong>Reality check:</strong> Minions are a LONG-TERM investment. Expect a long payback period, so compare tier upgrades by return before buying.
                            </CardText>
                            <CardText>
                                👉 <Link href="/guides/optimal-minion-setups">Optimal Minion Setups for Maximum Passive Income</Link>
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🔧 Craft Flipping (Best for knowledge players)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Find items that cost less to craft than they sell for on the AH. Profit depends on finding crafts with a good margin.
                            </CardText>
                            <CardText>
                                <strong>Complexity:</strong> Requires deep market knowledge. Check the recipe unlock, total material cost and any listing or sale fees before crafting.
                            </CardText>
                            <CardText>
                                <strong>How to do it right:</strong> Use <Link href="/crafts">Craft Flips</Link> to compare estimated margins. Test one craft and confirm the sale before scaling.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 10–30 minutes of analysis + crafting.
                            </CardText>

                            <CardTitle as="h3" className="mt-4" id="cofl-optimize">/cofl optimize: A Profit Advisor for These Methods</CardTitle>
                            <CardText>
                                <strong>/cofl optimize</strong> (alias <strong>/cofl op</strong>) is a personal profit advisor in the SkyCofl mod. It tells you what to do next, one item at a time, in the mod&apos;s on-screen info display (HUD), with its estimated value and how long it takes, plus Skip and Snooze controls. The full plan is shown in chat with <strong>/cofl op</strong>. It is opt-in: running <strong>/cofl op</strong> turns it on. It is a helper, not guaranteed profit.
                            </CardText>
                            <CardText>
                                <strong>Requirements:</strong> Premium and a verified Minecraft account (<strong>/cofl verify</strong>). Gear upgrade advice and active method claims require Premium+. <Link href="/updates/2026/12">SkyCofl December updates</Link>
                            </CardText>
                            <CardText>
                                <strong>What it checks:</strong> first your passive income slots so they do not sit idle: bazaar orders, auction house slots, Kat pet upgrades, Forge slots, the Garden composter, minions (when to collect, including waiting for mayor Derpy when that pays more) and bank interest. Once those are handled, it suggests an active money-making task that fits your profile and a pet to level alongside it. If it lacks data, it asks you to open the relevant menu (for example your Composter) instead of guessing.
                            </CardText>
                            <CardText>
                                <strong>Controls:</strong> <strong>/cofl op off</strong> turns the display off, <strong>/cofl op disable &lt;kind&gt;</strong> hides a kind of advice until re-enabled, Snooze defers it, and <strong>/cofl op steps</strong> shows steps for the current recommendation.
                            </CardText>
                            <CardText>
                                Pair it with the methods above: it covers the passive ones (minions, Forge, <Link href="/guides/kat-flips">Kat</Link>, bazaar orders) while you pick an active method. See also <Link href="/bazaar">Bazaar Flips</Link> and <Link href="/crafts">Craft Flips</Link>.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">What's the Right Method for YOU?</CardTitle>

                            <CardTitle as="h4">I'm brand new (no capital, no gear)</CardTitle>
                            <ul>
                                <li>✅ Start: Farming or Mining (build your first few million coins)</li>
                                <li>✅ Then: If you have Bazaar access, test a small order with part of your first 1M</li>
                                <li>✅ Slayer: Start with a low tier if you can clear it and afford the quest fee</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I have 1M–50M capital</CardTitle>
                            <ul>
                                <li>✅ Try: Bazaar flipping alongside farming or another active method</li>
                                <li>✅ Also good: Farming as side income, Craft Flips if you understand markets</li>
                                <li>✅ Check: Slayer and Dungeon tiers by clear speed and requirements</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I have 50M–500M capital</CardTitle>
                            <ul>
                                <li>✅ Try: Multiple Bazaar orders if your test batches fill</li>
                                <li>✅ Also good: Slaying (build the gear), Minion setup (passive income)</li>
                                <li>✅ Consider: Craft Flips for extra income</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I have 500M+ and late-game unlocks</CardTitle>
                            <ul>
                                <li>✅ Try: Dungeons (M7), Infernal Kuudra or Slayers if you meet the requirements</li>
                                <li>✅ Trading: Increase order size when demand supports it</li>
                                <li>✅ Passive: A well-upgraded minion setup, collected regularly</li>
                            </ul>

                            <hr />
                            <CardTitle as="h4" className="mt-4">FAQ: Money-Making Methods</CardTitle>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Which method makes the most coins per hour?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> The January 2 community snapshot estimated ~21.3M per hour for M7 and ~28.1M for Blaze Slayer. Bazaar profits depend on spread and filled orders. Compare your results after sale fees and supplies. Check the <Link href="/tasks">live methods list</Link> for current numbers.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Should I farm or flip?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Farm or mine for your first few million coins, then start flipping. Keep your farming route if you want Farming XP, and test Bazaar orders alongside it to compare proceeds.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How do I know which method is most profitable for me RIGHT NOW?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Track a few full sessions and compare your proceeds after costs with estimates on the <Link href="/tasks">live methods list</Link>. Measured data beats guessing. <strong>/cofl optimize</strong> can also suggest what to do next.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Is there any "always profitable" method?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> No. Profitability of every method fluctuates with market conditions, updates and competition. Always verify current data using SkyCofl tools before committing capital.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Can I combine methods?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Yes! Many players combine: farm for XP and coins, leave Bazaar orders open while doing Slayer quests, collect minions while actively playing. Mix methods to stay engaged and maximize income.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: What if I don't have time for active grinding?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Use low-effort methods: Minions (a few minutes to collect), or slow-cycle Bazaar flipping (check once or twice daily). Try fishing when you have time for active play.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Is flipping actually better than everything else?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Flipping can fit around another activity while orders fill. Compare realized proceeds with how long the orders tie up coins. Slaying, farming, and dungeons are more fun for many players. The "best" method is what you'll actually stick with.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How much capital do I need to "succeed" at flipping?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> There is no hard minimum, and you can start small. Growth depends on how well you pick flips and on the market, so compare actual sale proceeds with what you spent. <Link href="/guides/starter-items-under-10m">Starter items under 10M</Link>
                                    </CardText>
                                </CardBody>
                            </Card>

                            <hr />
                            <Link href="/guides" passHref>
                                Back to Guides
                            </Link>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
