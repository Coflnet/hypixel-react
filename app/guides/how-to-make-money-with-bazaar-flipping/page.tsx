import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "How to Make Money with Bazaar Flipping in Hypixel SkyBlock (2027)",
    "Find Bazaar flips, calculate profit after sale tax, size your orders and track what actually sells in Hypixel SkyBlock.",
    undefined,
    [],
    "How to Make Money with Bazaar Flipping",
    getCanonicalUrl('/guides/how-to-make-money-with-bazaar-flipping')
);

export default function HowToMakeMoneyWithBazaarFlippingPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to Make Money with Bazaar Flipping: Complete Profit Strategy</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                <strong>Bazaar flipping can scale with capital and available trading volume.</strong> Place a buy order near the highest buy order, wait for players to sell into it, then create a sell offer near the cheapest listing. Check spread, volume, fees, turnover, budget, and risk before placing each order.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">The Bazaar Flipping Formula: Buy Low, Sell High, Repeat</CardTitle>
                            <CardText>
                                The gross spread is the difference between the two order prices. Use the actual units and prices to work out what you keep:
                            </CardText>
                            <ul>
                                <li><strong>Gross Spread:</strong> Sell Price - Buy Price = Raw Profit per Item</li>
                                <li><strong>Fees:</strong> Sale proceeds × your sale tax rate (1.25% by default)</li>
                                <li><strong>Net Profit:</strong> Units sold × (sale price per unit × (1 − tax rate) − cost per unit)</li>
                                <li><strong>Profit Per Hour:</strong> Net profit from completed flips ÷ elapsed hours</li>
                            </ul>
                            <CardText className="mt-3">
                                Example: Buy 1,000 units of an item at 50 coins each and sell at 52. Gross profit is 2,000 coins. The default 1.25% sale tax costs 650, leaving 1,350. Ten identical completed flips would net 13,500 coins. At this rate your break-even exit is about 50.63 coins per unit before rounding (50 ÷ 0.9875).
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Step 1: Quick Start — Place Your First Flip</CardTitle>
                            <ol>
                                <li><strong>Visit <Link href="/bazaar">Bazaar Flips</Link>.</strong> Use the default Profit/Hour sort to scan the leading candidates you can see, then verify both sides in game.</li>
                                <li><strong>Check the spread.</strong> Try a starting screen of 3% after fees and 500K daily volume, then see how much of the activity your batch can capture.</li>
                                <li><strong>Place a buy order.</strong> Size it to 5–10% of your capital. Try a price near the highest buy order. A discount of 2–5% to the instant-buy price can be a starting target if the spread allows it. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading">Bazaar trading mechanics</a>.</li>
                                <li><strong>Wait for fills.</strong> Check in after a few hours or the next day. Bazaar orders expire after seven days. Claim partial fills and recover any unused coins if you cancel or the order expires. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a>.</li>
                                <li><strong>Place a sell offer.</strong> Once you claim filled units, check prices again and list near the cheapest sell offer. If the spread narrows, recalculate what you would keep before relisting.</li>
                                <li><strong>Collect profit.</strong> Claim your sell order. Track the coins. Repeat.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Step 2: Optimize Capital & Turnover — Earn More Per Hour</CardTitle>
                            <CardText>
                                Flipping can scale with capital if the available volume supports it. Compare sample earnings with your own turnover. The figures below are illustrative targets and depend on filled quantities and net margins.
                            </CardText>
                            <ul>
                                <li><strong>Rookie (500K–5M):</strong> Try 1–2 items daily. Check Mithril or <Link href="/item/ENCHANTED_COBBLESTONE">Enchanted Cobblestone</Link>. At 50–500K net per completed flip, one or two such flips earn 50K–1M.</li>
                                <li><strong>Intermediate (5–50M):</strong> Try 5–10 items simultaneously, diversify across item types, and track which items restock fastest. Example daily target: 1–5M.</li>
                                <li><strong>Advanced (50M+):</strong> Try more item types as slots and market depth allow. Use SkyCofl data to evaluate trending markets. Example daily target: 5–50M if your trades support it.</li>
                            </ul>
                            <CardText className="mt-3">
                                Five completed flips at 2% net on the same 10M-sized position yield 1M. If order management takes 15 minutes total, that is 4M per hour of active work. Measure elapsed time separately to see how long the coins were committed.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Step 3: Select High-Volume Items — The Difference Between Profit and Heartbreak</CardTitle>
                            <CardText>
                                A wide spread on a slow-moving item can leave you holding stock for weeks. Compare these example markets before committing capital:
                            </CardText>

                            <CardTitle as="h3">The Golden Rule: Turnover Beats Spread</CardTitle>
                            <ul>
                                <li><strong>High Volume (1M+ daily units), Low Spread (3–4%):</strong> If you net 2% on 10M and complete ten flips in a week, that is 2M per week or about 286K per day.</li>
                                <li><strong>Medium Volume (500K daily units), Medium Spread (5–6%):</strong> If you net 4% on 10M and complete five flips in a week, that is 2M per week or about 286K per day.</li>
                                <li><strong>Low Volume (50K daily units), High Spread (20%+):</strong> A position can take weeks to exit. If you net 20% on 1M once in a 30-day month, that is 200K per month or about 6.7K per day.</li>
                            </ul>
                            <CardText className="mt-3">
                                Use the <Link href="/bazaar">Bazaar Flips</Link> page and sort by <strong>Volume ⇩</strong>. The leading items are a place to start. Check both instant buys and instant sells in Bazaar Advanced Mode to see activity on both order sides.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Step 4: Master Bazaar Fees — Shaving Off Hidden Costs</CardTitle>
                            <CardText>
                                Bazaar fees silently eat into your profit. Understanding them is critical:
                            </CardText>
                            <ul>
                                <li><strong>Default Fee Rate:</strong> 1.25% of sale proceeds. On a sell offer the tax applies when you claim the proceeds.</li>
                                <li><strong>Total per Flip:</strong> Apply the tax to the exit price when calculating your break-even price.</li>
                                <li><strong>Bazaar Flipper:</strong> Level I lowers the rate to 1.125%. Level II lowers it to 1%.</li>
                                <li><strong>Real Impact:</strong> Going from 1.25% to 1.125% on 10M in sale proceeds saves 12.5K coins. Derpy quadruples sale taxes. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a> and <a href="https://hypixel.net/threads/hypixel-skyblock-patch-notes-0-20-3-better-mayors.5692280/">Hypixel’s mayor patch notes</a>.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Step 5: Data-Driven Item Selection — Use Tools, Not Gut Feeling</CardTitle>
                            <CardText>
                                Professional flippers use data, not intuition. If you want consistent Bazaar flipping profit, build each trade around live spread data, recent volume, price history, and a clear exit plan. Here's the toolkit:
                            </CardText>
                            <ul>
                                <li><strong><Link href="/bazaar">Bazaar Flips Tool</Link>:</strong> Sort by Profit/Hour or Volume. Open a candidate to inspect both sides of the order book and compare the current prices with its 7-day history.</li>
                                <li><strong><Link href="/topMovers">Top Movers</Link>:</strong> See which items are trending up or down in price. Spot early shifts in demand and avoid items that are crashing.</li>
                                <li><strong><Link href="/crafts">Crafts Tool</Link>:</strong> Identify items that are inputs for recipes. Crafting demand often spikes, creating flip opportunities.</li>
                                <li><strong>SkyCofl Mod Commands:</strong> Use <code>/cofl bazaar &lt;item name&gt;</code> to search spreads, <code>/cofl bz</code> for your personal plan when signed in, and <code>/cofl bz history</code> to review completed flips. Without Starter Premium the spread list shows a sample and a search hides the two top entries. See the <Link href="/wiki/bazaar-flips">SkyCofl Bazaar command guide</Link>.</li>
                                <li><strong><Link href="/premiumBazaar">Premium Bazaar</Link>:</strong> Use demand-based planning to check orders against your budget, the live order book, and your open orders.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Step 6: Risk Management — Protecting Your Capital</CardTitle>
                            <CardText>
                                Flipping carries risks. Prices can crash, items can lose demand, markets can shift overnight. Mitigate with:
                            </CardText>
                            <ul>
                                <li><strong>Position Sizing:</strong> Never put more than 25% of capital on a single item. Spread 10-20 items across your portfolio. You have 14 slots for buy orders and sell offers together, or 28 with Bazaar Flipper II.</li>
                                <li><strong>Price Crash Detection:</strong> Check 7-day price history on any item before buying. If price crashed recently, avoid it.</li>
                                <li><strong>Volume Verification:</strong> If an item that once traded 100M units daily shows few trades in the last 24 hours, check current depth and demand before placing an order.</li>
                                <li><strong>Stop-Loss Rules:</strong> If an item's price drops more than 5% from your buy price and volume dries up, sell at a small loss rather than hold and lose more.</li>
                                <li><strong>Event Awareness:</strong> Major SkyBlock events (new dungeons, crafting changes) can spike or crash prices. Reduce exposure during events.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Example Weekly Profit Calculation</CardTitle>
                            <CardText>
                                Suppose you have 20M capital and set aside 17M across five items. The volumes, returns, and fill rates below are example inputs. The returns are after sale tax:
                            </CardText>
                            <ol>
                                <li>Item A (4M capital): 3% net return, 500K daily units. If two flips complete each week, profit is 240K.</li>
                                <li>Item B (3M capital): 2% net return, 1M daily units. If five flips complete each week, profit is 300K.</li>
                                <li>Item C (3M capital): 2.5% net return, 800K daily units. If three flips complete each week, profit is 225K.</li>
                                <li>Item D (4M capital): 3.5% net return, 300K daily units. If two flips complete each week, profit is 280K.</li>
                                <li>Item E (3M capital): 2.8% net return, 600K daily units. If four flips complete each week, profit is 336K.</li>
                            </ol>
                            <CardText className="mt-3">
                                <strong>Total weekly example: 1.381M, or about 197K per day.</strong> Four identical weeks would make 5.524M. A larger budget can only extend this result if each market can absorb the larger orders at the same prices and pace.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced Techniques for Scaling</CardTitle>

                            <CardTitle as="h3">1. Event Flipping</CardTitle>
                            <CardText>
                                New dungeons, crafting recipes, and seasonal events can change prices. Watch patch notes and community discussions for early signs, and test whether the current spread still leaves room after fees.
                            </CardText>

                            <CardTitle as="h3">2. Trend Riding</CardTitle>
                            <CardText>
                                Use <Link href="/topMovers">Top Movers</Link> to find recent price moves. A 10–20% move can offer more room than a 2–3% move, but recalculate your exit if the trend reverses.
                            </CardText>

                            <CardTitle as="h3">3. Time-Based Flipping</CardTitle>
                            <CardText>
                                Prices can vary throughout the day and week. Test whether a specific item is cheaper on weekends and sells higher on weekdays using its own chart and your fill history.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the minimum capital needed to start?</CardTitle>
                                    <CardText>
                                        Choose a test size based on the unit price and your purse. Try a small batch using 100K–500K coins and consider 1–2M or 2–5M budgets once you understand how it fills.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How many hours per day do I need to flip actively?</CardTitle>
                                    <CardText>
                                        You can place orders and spend a couple of minutes a day checking them, or monitor more actively. Treat 10–20 flips in an hour as a scenario that requires actual fills and enough depth on both sides.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How long does it take to turn 1M into 100M?</CardTitle>
                                    <CardText>
                                        At a hypothetical 10% daily net return fully compounded, the math reaches 100M in 49 days. At 2–3%, it takes about 156–233 days. Your actual time depends on fill speed, losses, and how much capital you can reinvest.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Can I combine flipping with other money-making methods?</CardTitle>
                                    <CardText>
                                        Yes. For example, farm or run dungeons while buy orders fill, then check on filled orders between activities.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Should I use instant buy/sell or orders?</CardTitle>
                                    <CardText>
                                        Buy orders and sell offers give you more control over prices. Instant trades are useful when you need speed, including a quick exit or a one-sided instant trade with enough margin. Buying and selling instantly at unchanged prices gives up the spread and pays sale tax.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the difference between Bazaar and Auction House flipping?</CardTitle>
                                    <CardText>
                                        Bazaar order flips suit commodities. The base sale tax is 1.25%. The Auction House suits items with distinct traits. It has fixed-price BINs and timed auctions, with listing fees and possible claim taxes. See the <Link href="/guides/bazaar-vs-auction-house">market comparison</Link> and <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House fees</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How do I know if an item is a "trap" (dead/dying)?</CardTitle>
                                    <CardText>
                                        Check the item’s price and trading history. A move from 1M daily units to 10K, or a spread above 20% with little buying, is a reason to check how much of your batch could actually sell.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Should I track every flip manually?</CardTitle>
                                    <CardText>
                                        Use the SkyCofl mod’s <code>/cofl bz history</code> or <code>/cofl bz list</code> for tracked completed Bazaar flips. Record anything the mod did not observe, and check your results weekly for patterns.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <hr />

                            <CardTitle as="h3" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — real-time spreads sorted by profitability</li>
                                <li><Link href="/topMovers">Top Movers</Link> — trending items for event flipping</li>
                                <li><Link href="/flipper">Flipper Tool</Link> — advanced profit analysis</li>
                                <li><Link href="/premiumBazaar">Premium Bazaar</Link> — demand-based flip rankings</li>
                                <li><Link href="/guides/what-is-bazaar-flipping">What is Bazaar Flipping</Link> — fundamentals</li>
                                <li><Link href="/guides/best-item-to-flip-right-now">Best Item to Flip Right Now</Link> — real-time picks</li>
                                <li><Link href="/guides/automating-flips">Automating Flips (Risks & Alternatives)</Link> — why not to use bots</li>
                            </ul>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    )
}
