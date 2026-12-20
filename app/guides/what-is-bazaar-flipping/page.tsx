import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "What Is Bazaar Flipping? Hypixel SkyBlock Beginner Guide 2027",
    "Learn how buy orders, sell offers, instant trades and Bazaar sale tax work in Hypixel SkyBlock, then try a small flip.",
    undefined,
    [],
    "What Is Bazaar Flipping in Hypixel SkyBlock?",
    getCanonicalUrl('/guides/what-is-bazaar-flipping')
);

export default function WhatIsBazaarFlippingPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">What is Bazaar Flipping in Hypixel Skyblock?</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                <strong>Bazaar flipping is the practice of buying items low and selling them high on the Hypixel SkyBlock Bazaar to generate profit.</strong> You profit from the difference between your entry and exit, after sale tax. Orders can take time to fill, while instant trades use orders already open. You can try a small order with 500K coins or less, depending on the item. Bazaar trading unlocks at SkyBlock Level 7. Visit the Bazaar in the Hub or use <code>/bazaar</code> with an active Booster Cookie. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">SkyBlock Wiki Bazaar guide</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How Bazaar Flipping Works: The Mechanics</CardTitle>
                            <CardText>
                                Every item on the Bazaar has two sides. Here they are labeled by the order type:
                            </CardText>
                            <ul>
                                <li><strong>Highest buy order:</strong> What another player will pay if you use <strong>Sell Instantly</strong>.</li>
                                <li><strong>Lowest sell offer:</strong> What another player asks if you use <strong>Buy Instantly</strong>.</li>
                                <li><strong>Spread:</strong> The difference between these two prices = your profit potential before fees</li>
                            </ul>
                            <CardText className="mt-3">
                                As a flipper, you create a <strong>buy order</strong> near the highest buy order and wait for players to sell into it. Claim the filled units, recheck prices, then create a <strong>sell offer</strong> near the cheapest sell offer. Larger instant trades can fill across several price levels. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading">Bazaar trading mechanics</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Bazaar Fees and Profit Calculation</CardTitle>
                            <CardText>
                                Use the rate that applies when you sell:
                            </CardText>
                            <ul>
                                <li><strong>Default Fee Rate:</strong> 1.25% of sale proceeds. Sell-offer tax is applied when you claim the proceeds.</li>
                                <li><strong>Reduced Fee:</strong> Bazaar Flipper I lowers the sale tax to 1.125%, and Bazaar Flipper II lowers it to 1%.</li>
                                <li><strong>Mayor perk:</strong> Derpy quadruples sale taxes. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a> and <a href="https://hypixel.net/threads/hypixel-skyblock-patch-notes-0-20-3-better-mayors.5692280/">Hypixel’s mayor patch notes</a>.</li>
                            </ul>
                            <CardText className="mt-3">
                                <strong>Example calculation:</strong> If you buy 1,000 coins worth of items and sell them for 1,100, gross profit is 100 coins. At 1.25% the sale tax is 13.75 coins, so the net profit is about 86 coins after rounding.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Two Main Bazaar Flipping Strategies</CardTitle>
                            
                            <CardTitle as="h3">1. Buy Orders (Recommended for Beginners)</CardTitle>
                            <CardText>
                                Place a competitive buy order near the highest buy order. You could bid 5–10% below the instant-buy price if the spread allows it. Wait for sellers to fill your order, then list the claimed units near the cheapest sell offer. Estimate fill time from market activity and the amount ahead of you.
                            </CardText>
                            <ul>
                                <li><strong>Pros:</strong> Better price control, lower immediate capital loss, better profit margins</li>
                                <li><strong>Cons:</strong> Longer wait times, capital locked up, requires volume validation</li>
                                <li><strong>Starting screen:</strong> 500K–50M capital and items with 500K+ daily units traded are example ranges. Test the order size yourself.</li>
                            </ul>

                            <CardTitle as="h3">2. Using Instant Trades for One Side</CardTitle>
                            <CardText>
                                An immediate buy followed by an immediate sale in the same market pays the higher sell-offer price and takes the lower buy-order price before tax. To use one instant leg, check whether an instant buy followed by a higher sell offer or an order buy followed by instant sell still leaves room for profit. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading">Bazaar trading mechanics</a>.
                            </CardText>
                            <ul>
                                <li><strong>Pros:</strong> One immediate leg. For example, instant sell lets you recover coins quickly from a filled buy order.</li>
                                <li><strong>Cons:</strong> Instant prices can shrink the margin and larger batches can trade across multiple price levels.</li>
                                <li><strong>Examples to inspect:</strong> <Link href="/item/ENCHANTED_COBBLESTONE">Enchanted Cobblestone</Link>, Mithril, and Fine Sapphire Gemstone. Start with a batch that fits the market and your purse.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Selecting Items to Flip: Volume vs. Margin</CardTitle>
                            <CardText>
                                The key to profitable flipping is choosing the right items. Most beginners chase huge margins on dead items—this is a trap.
                            </CardText>
                            <ul>
                                <li><strong>Higher-volume example:</strong> A market showing 5–10% spreads and 500K–1M daily units may be worth testing. Five turns at 5% net would earn 25% of the starting capital if you keep the batch size fixed and both orders fill each time.</li>
                                <li><strong>Low-volume example:</strong> An item with a 20%+ spread and 100–300 units traded per day might take a week or longer. Check sell-side demand before buying.</li>
                                <li><strong>Rule of thumb:</strong> Compare 1–3% net margins on 500K+ daily units with 10%+ margins on 50K daily units. Choose based on how much of that activity your batch could capture.</li>
                            </ul>
                            <CardText className="mt-3">
                                Use the <Link href="/bazaar">Bazaar Flips</Link> page to sort by volume or estimated profit per hour. Check <Link href="/topMovers">Top Movers</Link> to spot trending items. Run <code>/cofl bazaar &lt;item name&gt;</code> to search spread candidates and verify the prices in the Bazaar.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Starting Capital Requirements</CardTitle>
                            <CardText>
                                You can start with very little. Use these capital and earnings ranges as scenarios and test them against your actual fills:
                            </CardText>
                            <ul>
                                <li><strong>500K–1M:</strong> Flip one active item such as Enchanted Cobblestone or Mithril. At 50–100K per completed flip and 1–2 completed flips, the example yields 50–200K daily.</li>
                                <li><strong>5–10M:</strong> Test 3–5 items simultaneously for diversification and faster capital reuse. Example daily target: 500K–2M.</li>
                                <li><strong>50M+:</strong> Test more items as your order slots allow. Example daily target for 10–20 markets: 2–10M.</li>
                                <li><strong>100M+:</strong> Use market research tools to compare larger batches. Example daily target: 10–50M, if spreads and fills support it.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Risk Management & Common Traps</CardTitle>
                            <CardText>
                                Even high-volume items carry risks:
                            </CardText>
                            <ul>
                                <li><strong>Price Crashes:</strong> Market events or updates can collapse item prices. Always cap your position size to 10-25% of capital per item.</li>
                                <li><strong>Illiquidity Traps:</strong> An item shows volume but fills very slowly. Wait times balloon. Verify by checking 7-day history on the Bazaar page.</li>
                                <li><strong>Over-Leveraging:</strong> Placing buy orders for 50% of your capital on one item. If prices move against you, you're stuck. Diversify.</li>
                                <li><strong>Ignoring Fees:</strong> A 2% gross spread leaves approximately 0.725% on cost at the 1.25% base sale tax. A 3% screen gives you more room for changing prices.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Tools & Workflow for Successful Flipping</CardTitle>
                            <CardText>
                                Modern flipping requires data. Here's the recommended toolset:
                            </CardText>
                            <ul>
                                <li><strong><Link href="/bazaar">Bazaar Flips Tool</Link>:</strong> Sort by profit per hour or volume, search by name, and filter by minimum estimated profit. Use <Link href="/premiumBazaar">Premium Bazaar Flips</Link> for a plan with a budget.</li>
                                <li><strong><Link href="/topMovers">Top Movers</Link>:</strong> See which items are trending up/down in price. Spot early momentum shifts.</li>
                                <li><strong>SkyCofl Mod:</strong> Run <code>/cofl bazaar &lt;item name&gt;</code> to find spreads or <code>/cofl bz</code> for a personal plan when signed in. See the <Link href="/wiki/bazaar-flips">SkyCofl Bazaar command guide</Link>.</li>
                                <li><strong>Spreadsheet Tracking:</strong> Log each flip (item, buy price, sell price, profit, time held). Review weekly for patterns and improvements.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Daily Routine for Flippers</CardTitle>
                            <CardText>
                                Even casual flippers benefit from structure:
                            </CardText>
                            <ol>
                                <li><strong>Morning (5 min):</strong> Check Bazaar Flips page. Verify top 3 items haven't crashed overnight. Adjust buy orders if needed.</li>
                                <li><strong>Midday (2 min):</strong> Quick check: are my buy orders filling? Any sell orders to place?</li>
                                <li><strong>Evening (10 min):</strong> Close out old flips. Review profit/loss. Pick 2-3 new items for tomorrow.</li>
                                <li><strong>Weekly (30 min):</strong> Analyze which items were most profitable. Identify patterns. Adjust strategy.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the difference between Bazaar flipping and Auction House flipping?</CardTitle>
                                    <CardText>
                                        Bazaar trades commodities through orders and instant trades, with a base 1.25% sale tax. The Auction House trades gear and pets through fixed-price BIN listings and timed auctions. Listing fees and claim taxes depend on the listing. See the <Link href="/guides/bazaar-vs-auction-house">Bazaar and Auction House comparison</Link> and <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House fees</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How much profit can I realistically make per flip?</CardTitle>
                                    <CardText>
                                        Treat 1–2% net on highly liquid items (1M+ daily units), 2–5% on medium-volume items (500K), or 5–15% on slower items as scenarios to test. A 2% net flip on 10M capital repeated five times would make 1M if every round fills.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How long should I hold a buy order before canceling?</CardTitle>
                                    <CardText>
                                        Use 1–2 days on high-volume items or 3–5 days on medium-volume items as review points. Compare competing orders and recent activity. Orders expire after seven days. Claim any purchases before canceling or reclaiming unused coins. You can sell a partial fill while reviewing the rest. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What items should beginners flip?</CardTitle>
                                    <CardText>
                                        Start by comparing Enchanted Cobblestone, Mithril, and Fine Sapphire Gemstone. Look for an active market and test the suggested 1–3% spread or 500K+ daily-volume screens against current prices and fees. Explore Nether Wart, Glowstone Dust, or Titanium as you learn order timing. 5M is one example of a larger starting budget.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Is Bazaar flipping faster than farming or slaying?</CardTitle>
                                    <CardText>
                                        Bazaar orders can fill in the background while you farm or slay. Compare your recorded profit and time for each method. For example, 15–50M in an hour with 50M of capital would require a 30–100% net return on that starting capital over the hour. Your own fill history is a better basis for comparison.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Can I use bots or macros to automate flipping?</CardTitle>
                                    <CardText>
                                        Hypixel prohibits automated gameplay actions such as macros. Use spreadsheets or Bazaar pages to track and research opportunities, and place all orders yourself. See the <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">Hypixel SkyBlock Rules</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the best way to track my flips?</CardTitle>
                                    <CardText>
                                        Create a simple Google Sheet: columns for Item, Buy Price, Sell Price, Profit, Date Started, Date Ended, ROI%. Update it after each flip. After 50 flips, review: which items were most profitable? Which wasted time? Adjust your item selection based on data.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How do I avoid losing money on a bad flip?</CardTitle>
                                    <CardText>
                                        As a starting screen, check for 3% after fees, 500K daily units, a stable seven-day price, and a position under 25% of your capital. If prices fall, compare the cost of selling immediately with letting your coins stay tied up.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Can I combine Bazaar flipping with other money-making methods?</CardTitle>
                                    <CardText>
                                        Absolutely. Many players farm while their buy orders fill in the background. You can also flip while doing dungeons (afk bazaar monitoring) or minions auto-generate coins. Flipping is passive-friendly compared to slaying or boss farming.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the most common mistake beginners make?</CardTitle>
                                    <CardText>
                                        Chasing volume on dead items: "This item trades 100M daily so it must be good!" Dead items have large spreads because no one wants them. Focus instead on trending items with decent volume (500K+). Quality &gt; quantity. Also: over-leveraging. Don't put 50% of capital on one flip.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <CardTitle as="h3" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — live spreads and volume sorted by profitability</li>
                                <li><Link href="/topMovers">Top Movers</Link> — items with biggest 24h price changes</li>
                                <li><Link href="/flipper">Flipper Tool</Link> — advanced profit analysis</li>
                                <li><Link href="/guides/how-to-flip">How to Flip (step-by-step)</Link> — detailed flipping mechanics</li>
                                <li><Link href="/guides/how-to-make-money-with-bazaar-flipping">How to Make Money with Bazaar Flipping</Link> — profit optimization</li>
                                <li><Link href="/guides/best-item-to-flip-right-now">Best Item to Flip Right Now</Link> — real-time recommendations</li>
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
