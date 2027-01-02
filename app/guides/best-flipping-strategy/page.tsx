import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Best Flipping Strategy by Budget | Hypixel SkyBlock Guide",
    "Choose between Bazaar, NPC, craft, and Auction House flips. Set aside a coin reserve, track actual results, and scale trades that consistently sell.",
    undefined,
    [],
    "The best flipping strategy for your budget",
    getCanonicalUrl("/guides/best-flipping-strategy")
);

export default function BestFlippingStrategyPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Best flipping strategy — the short answer</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Start with one repeatable flip and set aside coins for upgrades or other purchases. As the trading budget grows, consider under 1M for building capital, 1–5M for Bazaar orders, 5–20M for adding crafts, and 20M+ for testing longer Auction House holds. Use <Link href="/bazaar">Bazaar Flips</Link> and <Link href="/crafts">Craft Flips</Link> to compare candidates. The budgets, earnings, and fill rates below are illustrative scenarios.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Strategy by capital level</CardTitle>

                            <CardTitle as="h3">Under 1M: Bootstrap phase (minions & farming)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Build initial capital to enter Bazaar flipping.
                                <br />
                                <strong>Example goal:</strong> Try reaching 1M in 7–14 days. To reach it from zero, you would need to earn about 71k–143k coins per day on average.
                            </CardText>
                            <ul>
                                <li><strong>Sugar Cane Minion setup:</strong> Check the current input prices and expected output of a Tier VI setup. If a setup cost 200k and yielded 100k/day after running costs, it would recover its cost in two days and earn 1M in about ten days before the setup cost.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Sugar_Cane_Minion">Sugar Cane Minion</a></li>
                                <li><strong>Farming (Farming XP):</strong> Try Wheat or Sugar Cane in the Garden. Harvest when crops have grown and measure whether your actual session supports a 50k–100k/day goal.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/The_Garden#Crops">Garden crop requirements</a></li>
                                <li><strong>NPC flipping:</strong> Compare an NPC shop price with the Bazaar sale proceeds. If a test batch cost 5k and sold for 20k net, it would earn 15k toward a 10–50k/day goal. Check the shop&apos;s stock. Many stackable Bazaar items have a per-item daily purchase limit at the NPC.{" "}<Link href="/npc">NPC Flips</Link> · <a href="https://hypixelskyblock.minecraft.wiki/w/Shops">NPC purchase limits</a></li>
                                <li><strong>Foraging:</strong> Gather wood to build an initial purse without spending coins on resale stock. Compare the sale proceeds with a goal such as 20k/day.</li>
                            </ul>
                            <CardText>
                                <strong>Risk:</strong> Gathering limits upfront spending. If you buy a minion setup, check how long the proceeds would take to repay it at current prices.
                            </CardText>

                            <CardTitle as="h3">1–5M: Bazaar volume phase</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Learn to turn over small positions in high-volume Bazaar items and measure the after-tax result.
                                <br />
                                <strong>Example timeline:</strong> To grow from 1M to 5M in one to three months, you would need to add 4M net over that period. Check your actual trade history to see whether that fits your play time.
                            </CardText>
                            <ul>
                                <li><strong>Portfolio composition:</strong> Split 1M across 5–10 items (200k per item max).</li>
                                <li><strong>Item selection:</strong> Use <Link href="/bazaar">Bazaar Flips</Link>, pick items with 3–8% margin + 10k+ units/day volume.</li>
                                <li><strong>Flip frequency:</strong> Track how many fills you get in a 30–90 minute session. Treat 5–15 trades per item and a 10–20% daily return as example assumptions to check against your results.</li>
                                <li><strong>Reinvestment example:</strong> If you earned and reinvested 10% every day, 1M would become 1.1M, then 1.21M, and pass 5M on day 17. Decide how much of any realized profit to redeploy after setting aside your reserve.</li>
                                <li><strong>Scaling:</strong> As capital grows, increase sizing (max 25% per flip at 5M). Add 3–5 new items weekly.</li>
                            </ul>
                            <CardText>
                                <strong>Risk:</strong> Check what a 10–20% price decline would do to your open orders and stock. Spreading orders across products with different uses can reduce your dependence on a single item.
                            </CardText>

                            <CardTitle as="h3">5–20M: Hybrid phase (Bazaar + Crafts + NPC)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Compare three strategies by realized profit and the time each ties up your coins.
                                <br />
                                <strong>Example capital split:</strong> 50% Bazaar, 30% Crafts, 20% NPC flipping / reserve
                            </CardText>
                            <ul>
                                <li>
                                    <strong>Bazaar (50% = 2.5–10M):</strong> Continue the volume strategy. Compare a position of up to 30% of your Bazaar allocation against the quantity you have actually sold in a session. Use 20–30 trades and a 5–15% daily return as model inputs only.
                                </li>
                                <li>
                                    <strong>Craft flipping (30% = 1.5–6M):</strong> Buy materials from Bazaar, craft items, sell to Bazaar/AH. Examples:
                                    <ul>
                                        <li>Compactor, Enchanted Redstone Dust, and Enchanted Cobblestone → Super Compactor 3000. Test whether the current output price supports a 5–10% net margin.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Super_Compactor_3000#Crafting">Super Compactor 3000 recipe</a></li>
                                        <li>Perfect Armor → a higher tier with Enchanted Diamond Blocks. Compare the actual costs with recent sales of the resulting tier before using a 15–30% margin assumption.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Perfect_Armor#Upgrading">Perfect Armor upgrades</a></li>
                                        <li>For gear upgrades, compare the cost and resale value of the exact result. Higher tiers of Crimson Armor come from prestiging the previous tier at a blacksmith.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Crimson_Armor#Obtaining">Crimson Armor tiers</a></li>
                                    </ul>
                                    To test a craft, check the collection unlock and every ingredient at your quantity. Make and sell one before you model higher returns, such as 8–20% over a day.
                                </li>
                                <li>
                                    <strong>NPC flipping (20% reserve):</strong> Look for shop-to-Bazaar flips in materials such as wood or crops, using the shop&apos;s actual remaining stock. A scenario earning 1.5–5M in a day would require enough eligible stock, buyers, and profit per unit to reach that sum. Keep unused coins available for Auction House opportunities.
                                </li>
                            </ul>
                            <CardText>
                                <strong>Risk:</strong> A market move can affect raw materials and crafted goods together. Check the resale price and demand for the finished product before committing the full budget.
                            </CardText>

                            <CardTitle as="h3">20M+: Advanced phase (AH + Bazaar + Crafts + Events)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Reserve part of your budget for higher-margin opportunities with longer holds.
                                <br />
                                <strong>Example capital split:</strong> 40% Bazaar, 20% Crafts, 20% AH, 20% reserve for events/spikes
                            </CardText>
                            <ul>
                                <li>
                                    <strong>Bazaar (40% = 8–20M on a 20–50M budget):</strong> Focus on high-volume items. Before planning for 30–50 trades or a 5–10% daily return, check what your recent trades actually filled and earned. Use the same check before committing 30–40% of the Bazaar allocation to one position.
                                </li>
                                <li>
                                    <strong>Craft flipping (20% = 4–10M on a 20–50M budget):</strong> Expand to crafts or dungeon gear upgrades you can price accurately. Model 10–30% margins and 1–3 flips/week per craft as examples, then compare them with actual sales.
                                </li>
                                <li>
                                    <strong>Auction House (20% = 4–10M on a 20–50M budget):</strong> Compare recent sales for pets, weapons with valuable upgrades, and dungeon gear. A pet priced at 5M may fit the budget, while a 50M pet needs a larger allocation. Test a 1–7 day hold and keep 2–10 active listings only if your budget and slots support them. Verify any apparent 20–100% margin against comparable sales, the listing fee, duration fee, and applicable collection tax.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House fees</a>
                                </li>
                                <li>
                                    <strong>Event reserve (20% = 4–10M on a 20–50M budget):</strong> Keep coins available around mayor perks, balance patches, and seasonal events. If buying a 50% dip, calculate your exit at a 20–50% rebound and compare with the loss if prices fall further.
                                </li>
                            </ul>
                            <CardText>
                                <strong>Risk:</strong> Medium–High. AH has liquidity risk (niche items stuck). Event plays are speculative. Hedge by maintaining diversified active flips across all 3 markets.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Core principles for ALL levels</CardTitle>

                            <CardTitle as="h3">1. Capital preservation &gt; raw return</CardTitle>
                            <CardText>
                                Losing 2M is worse than missing 5M in upside. Risk max 10–15% per flip. Diversify. Use <Link href="/topMovers">Top Movers</Link> to avoid volatility spikes.
                            </CardText>

                            <CardTitle as="h3">2. Reinvest completed profits within your budget</CardTitle>
                            <CardText>
                                In a mathematical example, reinvesting 100% of a 20% daily gain grows 1M to 1.2M, then 1.44M, and about 2.49M after five days. Keep your regular reserve intact and use completed sales to decide what you can redeploy.
                            </CardText>

                            <CardTitle as="h3">3. Diversify to hedge</CardTitle>
                            <CardText>
                                Using three or four methods can spread risk if their demand drivers differ. Check whether your Bazaar stock, craft inputs, and Auction House listings rely on the same updates or events.
                            </CardText>

                            <CardTitle as="h3">4. Track and optimize weekly</CardTitle>
                            <CardText>
                                Compare after-fee proceeds and time held. Review slow and losing trades weekly, and increase a batch only after repeated completed sales at the current size. Use <code>/cofl bazaar history</code> for tracked Bazaar trades and <code>/cofl flips</code> for Auction House history.{" "}<Link href="/wiki/bazaar-flips#bazaar-profit-history">Bazaar profit history</Link> · <Link href="/wiki/mod-commands#flipscommand">Auction House flip history</Link>
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Portfolio example: 10M capital</CardTitle>
                            <CardText>
                                <strong>Example allocation:</strong> The returns below are hypothetical. Count outstanding orders, craft materials, and finished stock against each allocation. If 7M of the purse is reserved for an upgrade, use a 3M trading budget instead.
                            </CardText>
                            <ul>
                                <li>Bazaar flips (5M) → 10 positions at 500k. You have 14 slots for buy orders and sell offers together, or 28 with Bazaar Flipper II. An 8–12% net gain on the full allocation would earn 400–600k.</li>
                                <li>Craft flips (2M) → four crafts at 500k or five at 400k. A 12–15% net gain on the full allocation would earn 240–300k once those crafts sell.</li>
                                <li>AH flips (2M) → two listings at 1M or four at 500k. If 1M in purchase cost resells at a 25–40% net margin, the gain would be 250–400k.</li>
                                <li>NPC/Reserve (1M) → Capitalizes on spikes, covers losses</li>
                            </ul>
                            <CardText>
                                <strong>Combined example:</strong> If all three sets of trades close as described, the gain is 890k–1.3M, or 8.9–13% of the starting 10M.
                                <br />
                                <strong>Monthly example:</strong> Ending a month at 25–45M from 10M requires 15–35M in actual net gains. Track completed trades across the month before extrapolating from a single round of sales.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>
                            <CardTitle as="h3">What's the fastest way to scale from 1M to 5M?</CardTitle>
                            <CardText>
                                <strong>Try small Bazaar orders first.</strong> Pick 3–5 busy items and see how many orders you can fill and resell. If you aim for 10–20 trades per day or a five-week growth goal, compare it with your actual results before committing more coins or play time.
                            </CardText>

                            <CardTitle as="h3">Should I do Bazaar or crafts first at 5M?</CardTitle>
                            <CardText>
                                <strong>Bazaar first, craft second</strong> is a reasonable starting approach if you already know the order workflow. Check what happens if a craft sells below its input cost. Use a small part of completed Bazaar profits for the first craft test.
                            </CardText>

                            <CardTitle as="h3">At what capital should I start AH flipping?</CardTitle>
                            <CardText>
                                <strong>20–30M is one example starting budget.</strong> Use the actual cost of the item, comparable sales, and all fees to decide whether you can afford to wait. Compare a hypothetical 10% daily Bazaar return with a 25% Auction House margin over 3–5 days using your own fill history before choosing.
                            </CardText>

                            <CardTitle as="h3">How do I survive a Bazaar crash?</CardTitle>
                            <CardText>
                                1. Diversify across products with different uses. With ten positions and three losses, check what happened to the remaining seven before adding more stock.
                                <br />
                                2. Consider a 20% coin reserve so you can keep trading while orders are open.
                                <br />
                                3. Reprice both inputs and finished goods before shifting to craft flips.
                                <br />
                                4. Use <Link href="/topMovers">Top Movers</Link> to check possible recoveries against recent trades.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — find high-volume items</li>
                                <li><Link href="/crafts">Craft Flips</Link> — profitable crafting chains</li>
                                <li><Link href="/flipper">AH Flipper</Link> — undervalued item finder</li>
                                <li><Link href="/topMovers">Top Movers</Link> — price volatility tracker</li>
                                <li><Link href="/guides/bazaar-vs-auction-house">Bazaar vs Auction House</Link></li>
                                <li><Link href="/guides/how-to-flip">How to Flip (step-by-step)</Link></li>
                                <li><Link href="/guides/how-to-start-flipping-with-no-money">How to Start with No Money</Link></li>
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
