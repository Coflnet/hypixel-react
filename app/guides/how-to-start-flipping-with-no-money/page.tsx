import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "How to Start Flipping with No Money | Hypixel SkyBlock",
    "Earn your first coins from Hub wheat, minions, or farming, then learn NPC and Bazaar flipping with a small starting budget.",
    undefined,
    [],
    "How to Start Flipping with No Money",
    getCanonicalUrl("/guides/how-to-start-flipping-with-no-money")
);

export default function HowToStartFlippingWithNoMoneyPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to start flipping with no money</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Start with Hub wheat, Sugar Cane Minions, or active farming. Use the first coins to try NPC or <Link href="/bazaar">Bazaar flipping</Link>
                                after the Bazaar unlocks at <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">SkyBlock Level 7</a>. A million coins is
                                a budget milestone. You can learn with much less. The timelines below are planning examples. Use your own output, sale prices and playtime.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Build a first budget with wheat</CardTitle>
                            <CardText>
                                Harvest wheat at the <a href="https://hypixelskyblock.minecraft.wiki/w/Farm">Hub Farm</a>. At the{' '}
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Wheat">NPC price of 2.5 coins</a>, 640 wheat sells for 1,600 coins before
                                counting seeds. After the Bazaar unlocks, a 2.5-coin Bazaar sale pays less than the merchant after the base 1.25% tax. A
                                2.6-coin sale pays about 2.57. Compare both quotes before selling.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Passive path: Sugar Cane Minion setup</CardTitle>
                            <CardText>
                                <strong>Why:</strong> The minion works while you are away, until its storage fills. You still need to collect output or use a shipping upgrade.
                            </CardText>
                            <ul>
                                <li><strong>Starting capital needed:</strong> 0 coins (farm initial resources, sell to NPC)</li>
                                <li><strong>Example upgrade schedule:</strong> Aim for Tier I on day 1, Tier V on day 5 and Tier VIII around day 14 if your material supply supports it.</li>
                                <li><strong>Base NPC proceeds per minion:</strong> The <a href="https://hypixelskyblock.minecraft.wiki/w/Sugar_Cane_Minion#Stats">output table</a> assumes a full day of production without storage interruptions, fuel or other bonuses.
                                    <ul>
                                        <li>Tier I: about 8.8k coins/day</li>
                                        <li>Tier V: 10.8k coins/day</li>
                                        <li>Tier VIII: about 12.2k coins/day</li>
                                    </ul>
                                </li>
                                <li><strong>Setup steps:</strong>
                                    <ol>
                                        <li>Gather sugar cane to unlock Sugar Cane Collection I. A new profile starts with <a href="https://hypixelskyblock.minecraft.wiki/w/Minions#Minion_Slots">five minion slots</a>.</li>
                                        <li>Craft a Tier I Sugar Cane Minion from 128 sugar cane and a wooden hoe. Place it on your island with the working area shown in its preview.</li>
                                        <li>Collect before storage fills, then sell to an NPC or compare the after-tax Bazaar quote.</li>
                                        <li>Use profits to level up minion + add new minions (Pumpkin, Melon)</li>
                                        <li>Set aside some proceeds for a small test order once your Bazaar access opens.</li>
                                    </ol>
                                </li>
                                <li><strong>Pro tips:</strong>
                                    <ul>
                                        <li>Use an Oak or Coal Minion in a second slot if you need that collection or want to compare income.</li>
                                        <li>Compare an Enchanted Lava Bucket for speed and a Super Compactor 3000 or Minion Storage to extend collection intervals. <Link href="/guides/optimal-minion-setups">Minion setups</Link></li>
                                        <li>Combine minion crops with active farming to add another source of coins.</li>
                                    </ul>
                                </li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Alternative path 1: Active farming (10–21 days)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Active farming can build a starting budget while your minions work. This example allows 2–3 hours of play per day.
                            </CardText>
                            <ul>
                                <li><strong>Garden setup:</strong> Open the <a href="https://hypixelskyblock.minecraft.wiki/w/The_Garden">Garden</a> at SkyBlock Level 5. Start with wheat at Garden I, then unlock pumpkin at Garden IV, sugar cane at V and melon at VI.</li>
                                <li><strong>Workflow:</strong>
                                    <ol>
                                        <li>Plant at the start of your session and leave room for a crop rotation.</li>
                                        <li>Harvest ripe crops as they regrow. Ordinary Garden crops grow while you are in the Garden. Greenhouse crops have their own growth rules.</li>
                                        <li>Sell to NPC or Bazaar (check pricing first)</li>
                                    </ol>
                                </li>
                                <li><strong>Sample daily goal:</strong> 50k–200k/day, depending on Garden level, gear and playtime.</li>
                                <li><strong>Planning window:</strong> 10–21 days to 1M is an illustration that can include time spent unlocking crops and buying gear.</li>
                                <li><strong>Pro tips:</strong>
                                    <ul>
                                        <li>Crop upgrades add +5 Crop Fortune per tier for that crop. Compare the upgrade cost with the additional yield.</li>
                                        <li>The <a href="https://hypixelskyblock.minecraft.wiki/w/Composter">Composter</a> converts Organic Matter and Machine Fuel into Compost. Use it to unlock more plots or compare the value of selling it.</li>
                                        <li><a href="https://hypixelskyblock.minecraft.wiki/w/Pest_Repellent">Pest Repellent</a> reduces pest spawns. Garden and crop growth upgrades help plants mature sooner.</li>
                                    </ul>
                                </li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Alternative path 2: NPC flipping</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Learn how sale prices and taxes affect your returns while testing with small amounts.
                            </CardText>
                            <ul>
                                <li><strong>How it works:</strong> Buy from a merchant and sell on the Bazaar when the expected after-tax sale covers the purchase cost.</li>
                                <li><strong>Items to price-check:</strong> The Bazaar quotes below are hypothetical unless dated.
                                    <ul>
                                        <li>Oak Log: <a href="https://hypixelskyblock.minecraft.wiki/w/Lumber_Merchant">Lumber Merchant</a> 5 coins each. Check the spread if the Bazaar quote is 20–25.</li>
                                        <li>Acacia Log: Lumber Merchant 5 coins each. Check the spread if the Bazaar quote is 30–40.</li>
                                        <li><a href="https://hypixelskyblock.minecraft.wiki/w/Sand#Shop_Purchase">Sand</a>: Builder base price 2 coins each. Check the spread if the Bazaar quote is 10–15.</li>
                                        <li><a href="https://hypixelskyblock.minecraft.wiki/w/Gravel#Shop_Purchase">Gravel</a>: Pat sells 15 for 65 coins, about 4.33 each. On January 2, 2027 the lowest Bazaar sell offer was 0.2 coins and there were no buy orders, so this one loses money.</li>
                                    </ul>
                                </li>
                                <li><strong>Sample daily goal:</strong> 100k–300k would require finding enough eligible items with profitable spreads. Check each <a href="https://hypixelskyblock.minecraft.wiki/w/Shops">merchant’s stock limits</a>.</li>
                                <li><strong>Planning window:</strong> A 14–20 day calendar budget can include unlocking the Bazaar, building working capital and days with few profitable trades.</li>
                                <li><strong>Workflow:</strong>
                                    <ol>
                                        <li>Farm raw materials (chop wood, dig sand/gravel)</li>
                                        <li>Sell to NPC (collect coins)</li>
                                        <li>Check the merchant cost and how much the Bazaar will pay after tax for the amount you want to sell.</li>
                                        <li>Buy a small batch from the merchant.</li>
                                        <li>Instant-sell or place a sell offer. Review your first sale before increasing the quantity.</li>
                                    </ol>
                                </li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Hybrid path for active players: Minions + Farming</CardTitle>
                            <CardText>
                                <strong>Recommended for</strong> players who can dedicate 1–2 hours/day.
                            </CardText>
                            <ul>
                                <li><strong>Day 1–5:</strong> Farm and place a Sugar Cane Minion. A sample farming target is 50k/day.</li>
                                <li><strong>Day 5–10:</strong> Farm casually and collect your minions. If farming brings in 30k and your minion setup earns 70k across all slots, that adds up to 100k/day.</li>
                                <li><strong>Day 10–14:</strong> Compare upgrades and add a second minion if it pays back. With a larger setup generating 200k/day and farming bringing in 50k/day, the combined rate would be 250k/day.</li>
                                <li><strong>Day 14+:</strong> Once you have the Bazaar unlocked and enough for a test order, try active flipping with part of the accumulated capital.</li>
                                <li><strong>Planning window:</strong> 7–10 days would take roughly 100k–143k in average daily savings. Time spent unlocking and upgrading can extend it.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">From 1M to 5M: First flipping campaigns</CardTitle>
                            <CardText>
                                If you have 1,600 coins from wheat and keep 1,000 for other uses, you have 600 for a test order.
                                At 20 coins each, that buys 30 units. If all 30 sell at 21 each, you collect about 622 after the base Bazaar tax.
                                Follow the <Link href="/guides/getting-started-with-flipping">first-order walkthrough</Link> before increasing the budget.
                            </CardText>
                            <ul>
                                <li><strong>Example allocation:</strong> With 1M set aside for trading, five equal positions would be 200k each. Try fewer at first if you can only track one or two markets.</li>
                                <li><strong>Item selection:</strong> Compare Wheat or Bone for smaller orders. Check how many units of Enchanted Sugar Cane your budget covers before placing an order.</li>
                                <li><strong>Flip frequency:</strong> Use 10–15 completed flips per item per day as a sample workload, then see how often your orders actually fill.</li>
                                <li><strong>Daily return:</strong> A sample 5–10% net return on 1M deployed would yield 50k–100k that day.</li>
                                <li><strong>Reinvestment:</strong> A full-reinvestment model assumes 100% of realized profit goes back into orders. Keep the coins you need for gear and other expenses available.</li>
                                <li><strong>Timeline:</strong> At a hypothetical 5–10% net daily return with full reinvestment, 1M reaches 5M in 17–33 days. Real proceeds vary with fills, losses and the amount you reinvest.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Comparison: Example paths to 1M</CardTitle>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Method</th>
                                        <th>Sample Daily Coins</th>
                                        <th>Playtime</th>
                                        <th>Example Timeline</th>
                                        <th>Best For</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Minions only</td>
                                        <td>20k–300k as a sample goal for the whole setup, depending on storage, tiers and slots</td>
                                        <td>~30 min/day</td>
                                        <td>14–30 days requires saving about 33k–71k per day</td>
                                        <td>Passive players</td>
                                    </tr>
                                    <tr>
                                        <td>Farming only</td>
                                        <td>50k–200k</td>
                                        <td>2–3 hours/day</td>
                                        <td>10–21 days</td>
                                        <td>Active grinders</td>
                                    </tr>
                                    <tr>
                                        <td>NPC flipping</td>
                                        <td>100k–300k</td>
                                        <td>2–3 hours/day</td>
                                        <td>14–20 days including setup</td>
                                        <td>Learn flipping early</td>
                                    </tr>
                                    <tr>
                                        <td>Hybrid (minions + farming)</td>
                                        <td>150k–400k</td>
                                        <td>1–2 hours/day</td>
                                        <td>7–10 days</td>
                                        <td>Players who prefer active and passive income</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">Mistakes to avoid</CardTitle>
                            <ul>
                                <li><strong>Review idle budget:</strong> Keep a reserve for your next purchase and consider putting extra coins into trades you have already tested.</li>
                                <li><strong>Don't spread too thin:</strong> Focus on 1–2 income sources first. Adding minions/farming/flipping all at once is overwhelming.</li>
                                <li><strong>Watch crop unlocks:</strong> Spend on crop upgrades once you know which crops you will actually harvest.</li>
                                <li><strong>Check the right NPC limit:</strong> Shops limit purchases on the forward route. The 500M daily NPC payout limit applies when you sell to a merchant. <Link href="/guides/npc-flipping-guide">NPC flipping guide</Link></li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">FAQ: Bootstrap edition</CardTitle>
                            <CardTitle as="h3">How do I reach SkyBlock Level 5 to unlock the Garden?</CardTitle>
                            <CardText>
                                Complete tutorials, unlock collections and level skills such as Farming, Mining or Fishing. Check the SkyBlock Menu for XP rewards. Budgeting 2–4 hours is a starting estimate.
                            </CardText>

                            <CardTitle as="h3">Can I start flipping with 100k instead of 1M?</CardTitle>
                            <CardText>
                                <strong>Yes.</strong> A 5% net return after fees would earn 5k on a 100k purchase. A 500k–1M budget lets you size up after your first orders fill.
                            </CardText>

                            <CardTitle as="h3">What if I want to skip minions and just farm/NPC flip?</CardTitle>
                            <CardText>
                                <strong>Doable.</strong> NPC flipping teaches you market mechanics faster than minions. Active farming is more engaging than waiting. Choose based on your playstyle, not speed.
                            </CardText>

                            <CardTitle as="h3">How fast can I reach 1M if I'm very active (5+ hours/day)?</CardTitle>
                            <CardText>
                                In a 5–7 day scenario, you would need to save about 143k–200k per day. Measure farming, minion collections and NPC flips before relying on that pace.
                            </CardText>

                            <CardTitle as="h3">Can I do this on Ironman?</CardTitle>
                            <CardText>
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Ironman">Ironman</a> profiles can sell eligible items to merchants.
                                The Bazaar allows Booster Cookie purchases and the Auction House allows cosmetic purchases. See the{' '}
                                <Link href="/guides/money-making-methods-by-stage">progression guide</Link> for ways to earn without resale.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — compare prices once you unlock the Bazaar</li>
                                <li><Link href="/guides/getting-started-with-flipping">Getting Started with Flipping</Link></li>
                                <li><Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link> — capital-based approaches</li>
                                <li><Link href="/guides/npc-flipping-guide">NPC Flipping Guide</Link></li>
                                <li><Link href="/guides/greenhouse-guide">Greenhouse Guide</Link> — setup, watering, and mutation mechanics for Garden farming</li>
                            </ul>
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
