import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-07";
const LAST_UPDATED_LABEL = "December 7, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Best Money Making Methods in Hypixel Skyblock 2027 | Complete Comparison Guide",
    "Complete comparison of all Skyblock money-making methods: flipping, farming, slaying, mining, fishing, dungeons, minions, and more. Includes rough coins/hour estimates, time investment, barrier to entry, SkyCofl tool recommendations and the /cofl optimize profit advisor.",
    undefined,
    [],
    undefined,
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
                                <strong>Not all grinding is created equal.</strong> In Hypixel Skyblock, your coin-per-hour, time investment, and barrier to entry vary wildly depending on your method. <strong>Bazaar flipping is usually the most capital-efficient path,</strong> but farming, slaying, mining, fishing, and other methods each have their place depending on your stage and goals. This guide compares the major money-making methods with rough estimates (check the live data linked below for current numbers) so you can choose what's right for you.
                            </CardText>
                            <div className="alert alert-info my-3" role="note">
                                <strong>See live coins/hour:</strong> the numbers below are rough long-term estimates, not guarantees. For current estimates measured from what players
                                actually earn right now, check the <Link href="/tasks">live money making methods list</Link> (coins/hour, players doing each method
                                and the best zones). Looking for a method for your stage (early game, AFK, Ironman or endgame)? See{" "}
                                <Link href="/guides/money-making-methods-by-stage">money making methods by stage</Link>.
                            </div>
                            <CardText>
                                <strong>Use the SkyCofl Mod to track actual profits from any method.</strong> Commands like <strong>/cofl profit</strong> and <strong>/cofl flips</strong> show you exactly what you're earning, removing guesswork and helping you optimize over time. Not sure what to do next? <strong>/cofl optimize</strong> (alias <strong>/cofl op</strong>) is a personal profit advisor that tells you what to do next (see <a href="#cofl-optimize">the section below</a>).
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Money Making Methods Comparison Chart</CardTitle>
                            <CardText>
                                <strong>Note:</strong> Specific numbers vary based on gear, RNG, and current market conditions. Use this chart as a general guide, not gospel. Always verify current profitability using SkyCofl tools before committing capital.
                            </CardText>
                            <div className="table-responsive">
                                <table className="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Method</th>
                                            <th>Coins/Hour (estimate)</th>
                                            <th>Starting Capital</th>
                                            <th>Daily Time</th>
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
                                            <td>Very Low</td>
                                            <td>High (more capital = more volume, until the market saturates)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Farming (crops)</strong></td>
                                            <td>~2M–8M</td>
                                            <td>None</td>
                                            <td>20–40 min</td>
                                            <td>Low</td>
                                            <td>Moderate (limited by farming gear and garden)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Slaying (Revenant/Tarantula)</strong></td>
                                            <td>~12M–25M</td>
                                            <td>20M–100M (gear)</td>
                                            <td>30–60 min</td>
                                            <td>Moderate</td>
                                            <td>Moderate (skill + RNG dependent)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Mining (Mithril/Gemstones)</strong></td>
                                            <td>~3M–10M</td>
                                            <td>None</td>
                                            <td>30–90 min</td>
                                            <td>Low</td>
                                            <td>Moderate (plateaus with gear)</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Fishing (Lava/Frozen)</strong></td>
                                            <td>~2M–8M</td>
                                            <td>None</td>
                                            <td>30–60 min</td>
                                            <td>Low</td>
                                            <td>Moderate</td>
                                        </tr>
                                        <tr>
                                            <td><strong>Dungeons (M7+)</strong></td>
                                            <td>~15M–40M</td>
                                            <td>100M+ (gear)</td>
                                            <td>60–120 min</td>
                                            <td>High</td>
                                            <td>High (team scaling)</td>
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

                            <CardTitle as="h4">🎯 Bazaar Flipping (BEST for capital efficiency)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Low barrier to entry, mostly passive while orders fill, and income scales with capital until the market saturates. It is not risk free: prices can move against you.
                            </CardText>
                            <CardText>
                                <strong>How it works:</strong> Place buy orders slightly below the sell price, then sell above the current buy price. The difference is your profit after the bazaar tax (the base tax is 1.25%; Community Shop upgrades can lower it).
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 5–15 minutes daily checking SkyCofl or using <strong>/cofl bazaar</strong>. The rest is passive.
                            </CardText>
                            <CardText>
                                <strong>Why most players miss it:</strong> New traders see the time spent and think "that's not work." Waiting orders still earn coins while you do something else, which is hard to beat for time spent.
                            </CardText>
                            <CardText>
                                <strong>SkyCofl advantage:</strong> Use <strong>/cofl bazaar</strong> in-game to see current bazaar flips. Use <Link href="/bazaar">Bazaar Flips</Link> to find every opportunity ranked by profit. Use <strong>/cofl profit</strong> to track actual earnings.
                            </CardText>
                            <CardText>
                                👉 <Link href="/guides/is-flipping-worth-it">Is Flipping Worth It? (ROI Analysis)</Link> | <Link href="/guides/how-to-flip">How to Flip: Step-by-Step</Link> | <Link href="/guides/best-item-to-flip-right-now">Best Item to Flip RIGHT NOW</Link>
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🌾 Farming (Best for low capital)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> No capital needed, low effort, fairly steady income and farming XP.
                            </CardText>
                            <CardText>
                                <strong>Best crops by profitability:</strong> Crop prices change with updates and demand, so compare the current sell prices on the <Link href="/bazaar">bazaar page</Link> before picking a crop. Low-margin crops are still fine when you farm for XP.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 20–40 minutes of active farming per session, though parts of it are low effort with proper setups.
                            </CardText>
                            <CardText>
                                <strong>Profitability ceiling:</strong> Farming has diminishing returns. After maxing farming fortune gear, you hit a plateau. Most serious players eventually switch to flipping or slaying.
                            </CardText>
                            <CardText>
                                <strong>SkyCofl integration:</strong> Use <strong>/cofl profit</strong> to track farming income and compare to other methods.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">⚔️ Slaying (Best for active combat)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Solid coins/hour with good gear, combat XP and valuable drops.
                            </CardText>
                            <CardText>
                                <strong>Capital requirement:</strong> 20M–100M in gear depending on boss tier. This is a MAJOR barrier compared to flipping.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 30–60 minutes per session minimum. High-effort activity.
                            </CardText>
                            <CardText>
                                <strong>Variance:</strong> RNG dependent. Great loot days vs. dry streaks. Most slayers combine with other methods for stability.
                            </CardText>
                            <CardText>
                                <strong>Compare to flipping:</strong> Slaying needs much more starting capital for gear. Flipping is usually the easier start for beginners.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">⛏️ Mining (Good for new players)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> No capital needed, builds mining XP and is easy to do while multitasking.
                            </CardText>
                            <CardText>
                                <strong>Best to mine:</strong> Mithril (consistent) or Gemstones (higher variance, higher reward). Check current ore and gemstone prices before committing.
                            </CardText>
                            <CardText>
                                <strong>Profitability:</strong> Usually lower than flipping, but consistent and easy.
                            </CardText>
                            <CardText>
                                <strong>Why miners should flip:</strong> Once you have some starting coins, flipping often grows them faster than mining. Mining is steady; flipping is more efficient.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🎣 Fishing (Best for chill gameplay)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Low effort, no capital needed and fishing XP.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 30–60 minutes of mostly AFK fishing per session.
                            </CardText>
                            <CardText>
                                <strong>Profitability:</strong> Usually modest and highly dependent on drops and gear, but low effort. Good side income.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🏰 Dungeons (Best for endgame teams)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> High coins/hour for endgame players with strong gear, valuable drops and team play.
                            </CardText>
                            <CardText>
                                <strong>Barrier to entry:</strong> M7 needs expensive gear (often 100M+) and serious skill. This is NOT beginner-friendly.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 60–120 minutes per session minimum for meaningful runs.
                            </CardText>
                            <CardText>
                                <strong>Variance:</strong> High RNG (drops, chests). Profit per run can swing a lot.
                            </CardText>
                            <CardText>
                                <strong>Reality check:</strong> Dungeons suit players with strong gear and a team. For beginners, flipping is usually the faster start.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🤖 Minions (Best for long-term passive income)</CardTitle>
                            <CardText>
                                <strong>Why it wins:</strong> Mostly passive: collect when storage fills, with little active play once set up.
                            </CardText>
                            <CardText>
                                <strong>Limits:</strong> Minions are not unlimited. How many you can place is capped by your minion slots. You start with 5, unlock more by crafting unique minion tiers, and can buy a few extra in the Community Shop (roughly 30 in total at most; check the wiki for the current exact cap). Scaling therefore comes from upgrading tiers, fuel and storage, not from adding endless minions.
                            </CardText>
                            <CardText>
                                <strong>Capital requirement:</strong> roughly 50M–500M depending on minion tier and count.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> A few minutes per collection, every few hours if you want storage to stay empty.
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
                                <strong>Complexity:</strong> Requires deep market knowledge. Most beginners fail at craft flipping because they don't understand material costs vs. item prices.
                            </CardText>
                            <CardText>
                                <strong>How to do it right:</strong> Use <Link href="/crafts">Craft Flips</Link> to see all profitable crafts ranked by margin. Start with high-margin items.
                            </CardText>
                            <CardText>
                                <strong>Time commitment:</strong> 10–30 minutes of analysis + crafting.
                            </CardText>

                            <CardTitle as="h3" className="mt-4" id="cofl-optimize">/cofl optimize: A Profit Advisor for These Methods</CardTitle>
                            <CardText>
                                <strong>/cofl optimize</strong> (alias <strong>/cofl op</strong>) is a personal profit advisor in the SkyCofl mod. It tells you what to do next, one item at a time, in the mod&apos;s on-screen info display (HUD), with its estimated value and how long it takes, plus Skip and Snooze controls. The full plan is shown in chat with <strong>/cofl op</strong>. It is opt-in: running <strong>/cofl op</strong> turns it on. It is a helper, not guaranteed profit.
                            </CardText>
                            <CardText>
                                <strong>Requirements:</strong> prem+ and a verified Minecraft account (<strong>/cofl verify</strong>), because it reads your game state through the mod.
                            </CardText>
                            <CardText>
                                <strong>What it checks:</strong> first your passive income slots so they do not sit idle: bazaar orders, auction house slots, Kat pet upgrades, Forge slots, the Garden composter, minions (when to collect, including waiting for mayor Derpy when that pays more) and bank interest. Once those are handled, it suggests an active money-making task that fits your profile and a pet to level alongside it. If it lacks data, it asks you to open the relevant menu (for example your Composter) instead of guessing.
                            </CardText>
                            <CardText>
                                <strong>Controls:</strong> <strong>/cofl op off</strong> turns the display off, <strong>/cofl op disable &lt;kind&gt;</strong> hides a kind of advice permanently, and snoozing hides it for a while.
                            </CardText>
                            <CardText>
                                Pair it with the methods above: it covers the passive ones (minions, Forge, <Link href="/guides/kat-flips">Kat</Link>, bazaar orders) while you pick an active method. See also <Link href="/bazaar">Bazaar Flips</Link> and <Link href="/crafts">Craft Flips</Link>.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">What's the Right Method for YOU?</CardTitle>

                            <CardTitle as="h4">I'm brand new (no capital, no gear)</CardTitle>
                            <ul>
                                <li>✅ Start: Farming or Mining (build your first few million coins)</li>
                                <li>✅ Then: Start Bazaar Flipping with 1M (profits compound as your capital grows)</li>
                                <li>❌ Avoid: Slaying (need 20M+ gear first)</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I have 1M–50M capital</CardTitle>
                            <ul>
                                <li>✅ Best: Bazaar Flipping (usually the best coins/hour for this capital level)</li>
                                <li>✅ Also good: Farming as side income, Craft Flips if you understand markets</li>
                                <li>❌ Not ready for: Slaying (need 20M+ gear), Dungeons (need 100M+ gear)</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I have 50M–500M capital</CardTitle>
                            <ul>
                                <li>✅ Best: Bazaar Flipping at scale (multiple simultaneous flips)</li>
                                <li>✅ Also good: Slaying (build the gear), Minion setup (passive income)</li>
                                <li>✅ Consider: Craft Flips for extra income</li>
                            </ul>

                            <CardTitle as="h4" className="mt-4">I'm endgame (500M+)</CardTitle>
                            <ul>
                                <li>✅ Best: Dungeons (M7+), Minions (up to your slot cap), Slayer farming</li>
                                <li>✅ Always: Bazaar Flipping (scales with capital until the market saturates)</li>
                                <li>✅ Passive: A well-upgraded minion setup, collected regularly</li>
                            </ul>

                            <hr />
                            <CardTitle as="h4" className="mt-4">FAQ: Money-Making Methods</CardTitle>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Which method makes the most coins per hour?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> For endgame players with gear, Dungeons and Slaying can reach roughly 15–40M/hour (estimate). Bazaar flipping scales with capital and spreads, so it can compete or beat them at high capital, while slaying and dungeons are capped by gear. Check the <Link href="/tasks">live methods list</Link> for current numbers.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Should I farm or flip?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Farm or mine for your first few million coins, then start flipping. Flipping usually pays better once you have some capital.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How do I know which method is most profitable for me RIGHT NOW?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Use <strong>/cofl profit</strong> to track actual earnings over a week, and compare methods on the <Link href="/tasks">live methods list</Link>. Measured data beats guessing. <strong>/cofl optimize</strong> can also suggest what to do next.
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
                                        <strong>A:</strong> Yes! Many players combine: farm for XP and coins, flip while waiting for slayer cooldowns, collect minions while actively playing. Mix methods to stay engaged and maximize income.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: What if I don't have time for active grinding?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Use low-effort methods: Minions (a few minutes to collect), Fishing (low effort), or slow-cycle Bazaar Flipping (check once or twice daily). Income is lower than active grinding but needs little daily time.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Is flipping actually better than everything else?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> For time-to-coins it usually is. For enjoyment and variety, not necessarily. Slaying, farming, and dungeons are more fun for many players. The "best" method is what you'll actually stick with.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How much capital do I need to "succeed" at flipping?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> There is no hard minimum, and you can start small. Growth depends on how well you pick flips and on the market, so track it with <strong>/cofl profit</strong> instead of expecting a fixed rate.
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
