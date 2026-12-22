import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Largest Bazaar Margins | How to Find Tradable Spreads in SkyBlock (2027)",
    "Find wide Bazaar spreads, calculate net margin, and use trading activity, market depth and price history to decide if a flip is worth placing.",
    undefined,
    [],
    "How to Find the Largest Bazaar Margins",
    getCanonicalUrl('/guides/largest-bazaar-margins')
);

export default function LargestBazaarMarginsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Largest Bazaar margins — the short answer</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Use <Link href="/bazaar">Bazaar Flips</Link> sorted by <strong>Profit/Hour</strong> or <strong>Volume ⇩</strong>, then compare percentage spreads on individual results. Try screening for 5%+ gross margin and 10K+ units per day, with 3–8% as a comparison range for routine flips. Investigate unusually wide spreads above 10% with the item price chart, order book, and <Link href="/topMovers">Top Movers</Link> before committing capital.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">The margin spectrum: safety vs reward</CardTitle>
                            <CardText>Use the ranges below as examples to compare against current prices and trading activity.</CardText>

                            <CardTitle as="h3">High-volume example (2–4% margin, 20K+ volume)</CardTitle>
                            <CardText>
                                <strong>Items:</strong> Sugar Cane, Wheat, Bone, <Link href="/item/ENCHANTED_COBBLESTONE">Enchanted Cobblestone</Link>
                                <br />
                                <strong>Why:</strong> Liquid markets, consistent prices, hard to manipulate
                                <br />
                                <strong>Risk:</strong> More active markets may be easier to exit. If the spread narrows or your order fails to fill, you can still lose coins.
                                <br />
                                <strong>Best for:</strong> Capital compounding (volume beats margin)
                            </CardText>

                            <CardTitle as="h3">Balanced (4–8% margin, 5k–15k volume)</CardTitle>
                            <CardText>
                                <strong>Items:</strong> Revenant Flesh, Tarantula Web, Enchanted Books
                                <br />
                                <strong>Why:</strong> Look for a useful margin and enough trading activity to support both legs.
                                <br />
                                <strong>Risk:</strong> Medium in this example. Check what happens to net profit if prices shift by 5–10%.
                                <br />
                                <strong>Best for:</strong> Intermediate flippers with diversified portfolio
                            </CardText>

                            <CardTitle as="h3">High-margin (8–20% margin, 1k–5k volume)</CardTitle>
                            <CardText>
                                <strong>Items:</strong> <Link href="/item/REFINED_DIAMOND">Refined Diamond</Link>, specific Enchanted Books, niche crafts
                                <br />
                                <strong>Why:</strong> Lower competition, unique demand drivers
                                <br />
                                <strong>Risk:</strong> High in this example. Low volume can delay fills. Stress-test the position with a 15–30% price swing.
                                <br />
                                <strong>Best for:</strong> Advanced flippers, testing new niches
                            </CardText>

                            <CardTitle as="h3">Red-flag (20%+ margin, &lt;1k volume)</CardTitle>
                            <CardText>
                                <strong>Items:</strong> Niche crafted items, recent updates, speculative plays
                                <br />
                                <strong>Why:</strong> Thin markets can have prices set by a handful of orders. Manipulation is one possible explanation.
                                <br />
                                <strong>Risk:</strong> After a steep price drop, such as a hypothetical 50% fall, there may be too little demand for an orderly exit.
                                <br />
                                <strong>Best for:</strong> Avoid unless you're an expert in that niche.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How to filter for real margins vs manipulation</CardTitle>

                            <CardTitle as="h3">✅ Potential opportunity: high margin + high volume</CardTitle>
                            <CardText>
                                <strong>Example:</strong> Enchanted Book (specific tier) showing 12% margin with 8k units/day
                                <br />
                                <strong>Check:</strong> Is this a new item? Did a recent update create demand? Check whether both sides still show enough activity for your batch.
                                <br />
                                <strong>Action:</strong> Test a small position while the spread is open. If you expect a 2–7 day window, compare your actual fill time with that assumption.
                            </CardText>

                            <CardTitle as="h3">❌ Possible manipulation: high margin + low volume</CardTitle>
                            <CardText>
                                <strong>Example:</strong> Obscure item showing 35% margin but only 200 units/day
                                <br />
                                <strong>Check:</strong> Is the cheapest listing supported by other offers nearby? Check order book depth and whether the recent price jumped suddenly.
                                <br />
                                <strong>Red flags:</strong>
                            </CardText>
                            <ul>
                                <li>A single visible price level carries 80%+ of the displayed sell depth</li>
                                <li>An abrupt price move, such as 2K to 3K overnight, without a clear reason</li>
                                <li>Buy wall is weak (low volume at current price)</li>
                            </ul>
                            <CardText>
                                <strong>Action:</strong> Avoid. Wait for price to stabilize or crash.
                            </CardText>

                            <CardTitle as="h3">✅ Legitimate but niche: stable mid-margin + consistent volume</CardTitle>
                            <CardText>
                                <strong>Example:</strong> Crafted Enchanted Block showing 6% margin with 3k units/day, steady for 30 days
                                <br />
                                <strong>Why it may work:</strong> A steady spread and recurring trades give you more data for estimating fill speed.
                                <br />
                                <strong>Action:</strong> Test what a small order earns before adding it to your regular flips.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Understanding what drives margin changes</CardTitle>

                            <CardTitle as="h3">1. Game updates (biggest mover)</CardTitle>
                            <CardText>
                                <strong>Example:</strong> A new minion tier increases demand for crafting materials. If the margin widens from 3% to 15%, check how long trading activity supports that spread.
                                <br />
                                <strong>Action:</strong> Check <Link href="/updates">updates page</Link> before gaming sessions. New items = margin opportunities.
                            </CardText>

                            <CardTitle as="h3">2. Mayor changes (predictable)</CardTitle>
                            <CardText>
                                <strong>Derpy mayor:</strong> Bazaar sale tax and Auction House claim taxes are quadrupled during the perk. Check how your net exit changes when claiming is more expensive. See <a href="https://hypixel.net/threads/hypixel-skyblock-patch-notes-0-20-3-better-mayors.5692280/">Hypixel’s mayor patch notes</a>.
                                <br />
                                <strong>Action:</strong> Check <Link href="/mayor#mayor-flips">Mayor Flips</Link> for predicted changes. Front-run the crowd.
                            </CardText>

                            <CardTitle as="h3">3. Supply shocks (temporary)</CardTitle>
                            <CardText>
                                <strong>Example:</strong> New players farming heavily → crop supply floods → Sugar Cane margin drops from 3% to 1%.
                                <br />
                                <strong>Action:</strong> Watch prices and trading activity over the next 3–14 days to see whether the margin recovers.
                            </CardText>

                            <CardTitle as="h3">4. Events (time-limited)</CardTitle>
                            <CardText>
                                <strong>Example:</strong> Double XP event → farming surge → crop and slayer drops supply increases → prices crash → margins vanish.
                                <br />
                                <strong>Action:</strong> Avoid flipping items affected by events during the event. Wait for post-event stabilization.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Using Bazaar Flips tool to hunt margins</CardTitle>

                            <CardTitle as="h3">Filter step-by-step</CardTitle>
                            <ol>
                                <li><strong>Sort by Profit/Hour</strong> and compare the percentage spreads of promising rows. Gross spread on cost is <code>(sale price − buy price) ÷ buy price × 100</code>.</li>
                                <li><strong>Sort by Volume ⇩</strong> and compare the activity of candidates. For example, screen for 5K+ units per day before checking both sides in game.</li>
                                <li><strong>Check volatility on the chart.</strong> If you are screening for swings smaller than 5%, compare the high and low over your intended holding window.</li>
                                <li><strong>Check 24h price history</strong> (click item to see if trend is stable or declining)</li>
                                <li><strong>Compare buy and sell depth.</strong> Large orders concentrated at one price can make your expected fill sensitive to a change in that level.</li>
                            </ol>

                            <CardTitle as="h3">Top 5 results = candidates to flip</CardTitle>
                            <CardText>
                                <strong>But don't flip all 5!</strong> Pick the top 2–3 based on:
                            </CardText>
                            <ul>
                                <li>You've flipped this item before (you know its patterns)</li>
                                <li>Volume is 10k+/day (faster turnover)</li>
                                <li>Margin is sustainable (not a one-day spike)</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Advanced: Finding margins before they spike</CardTitle>

                            <CardTitle as="h3">Watch <Link href="/topMovers">Top Movers</Link> for early signals</CardTitle>
                            <CardText>
                                Items that jumped 10%+ in 24h might have more runway. But check:
                            </CardText>
                            <ul>
                                <li>Is it hitting all-time high? (Risky—correction likely)</li>
                                <li>Is it at mid-range? (Safer—more upside potential)</li>
                                <li>Do you understand why it moved? (Bet on reversal or continuation?)</li>
                            </ul>

                            <CardTitle as="h3">Track margin trends over 7–30 days</CardTitle>
                            <CardText>
                                If an item’s margin has been steadily 3% for 30 days, then suddenly jumps to 8%, check for:
                            </CardText>
                            <ul>
                                <li>A real change in supply or demand that leaves room for a small test flip</li>
                                <li>Thin depth, temporary manipulation, or an exceptional order price</li>
                            </ul>
                            <CardText>
                                <strong>What to inspect:</strong> A sell wall smaller than 1% of daily volume is one example of a thin top price. Look at nearby levels and whether more buyers or sellers are trading. A thin or thick wall alone gives little evidence about who set the price.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Common margin-hunting mistakes</CardTitle>

                            <CardTitle as="h3">❌ Chasing 30%+ margins without checking volume</CardTitle>
                            <CardText>
                                Orders may take longer to fill and the margin can disappear while your coins are committed.
                                <br />
                                <strong>Fix:</strong> Compare spread after tax, the quantity you expect to sell, and the time it could take.
                            </CardText>

                            <CardTitle as="h3">❌ Flipping during volatile events (double XP, new update release)</CardTitle>
                            <CardText>
                                If demand changes quickly, the sale price may fall before your order fills.
                                <br />
                                <strong>Fix:</strong> Avoid flipping for 12–24h after major updates/events. Let dust settle.
                            </CardText>

                            <CardTitle as="h3">❌ Not comparing current margin to historical baseline</CardTitle>
                            <CardText>
                                Suppose Sugar Cane shows a 5% margin after trading around 2.5% for most of the month. Check what changed.
                                <br />
                                <strong>Fix:</strong> Check 30-day price chart. Is spread temporary or new normal?
                            </CardText>

                            <CardTitle as="h2" className="mt-4">FAQ: Margin hunting</CardTitle>
                            <CardTitle as="h3">What's the minimum margin to flip?</CardTitle>
                            <CardText>
                                <strong>Bazaar:</strong> A 2% gross spread leaves about 0.725% on cost at the 1.25% base sale tax. Use 3% as a starting screen if you want more room for changing prices. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a>.
                                <br />
                                <strong>AH:</strong> A 5% net target is one rule of thumb after listing fees and claim tax.
                            </CardText>

                            <CardTitle as="h3">Do margins stay consistent or change daily?</CardTitle>
                            <CardText>
                                High-volume items may show smaller swings than niche goods. A stable 2–3% spread or a 5–15% daily swing are examples to compare against the item’s actual prices. Use <Link href="/bazaar">Bazaar Flips</Link> to return to the current market.
                            </CardText>

                            <CardTitle as="h3">Should I flip every item showing &gt;5% margin?</CardTitle>
                            <CardText>
                                <strong>No.</strong> Pick 3–5 items max. You can't monitor 20 active flips. Quality over quantity.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related tools & guides</CardTitle>
                            <ul>
                                <li><strong><Link href="/bazaar">Bazaar Flips</Link></strong> — live margin finder</li>
                                <li><strong><Link href="/topMovers">Top Movers</Link></strong> — volatility tracker</li>
                                <li><strong><Link href="/item/ENCHANTED_COBBLESTONE">Example Item Chart</Link></strong> — historical prices and live order book</li>
                                <li><Link href="/guides/how-to-find-best-items-to-flip">How to Find Best Items</Link></li>
                                <li><Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link></li>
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
