import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Bazaar tax and Auction House fees | Hypixel SkyBlock",
    "Calculate break-even prices, BIN creation and collection fees, relisting costs and losses during Derpy with worked examples.",
    undefined,
    [],
    "Bazaar tax and Auction House fees",
    getCanonicalUrl("/guides/avoid-taxes-and-losses")
);

export default function AvoidTaxesAndLossesPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to Avoid Common Flipping Taxes and Transfer Losses</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Every flip you make in Hypixel Skyblock comes with costs beyond just the purchase price. Understanding and minimizing these taxes and fees is essential to maintaining healthy profit margins.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Understanding Hypixel Taxes</CardTitle>
                            
                            <CardTitle as="h3" className="mt-3">Bazaar Tax (1.25%)</CardTitle>
                            <CardText>
                                The <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar</a> normally takes 1.25% of every sale, including instant sales. For sell offers the rate applies at collection.
                                Visit Elizabeth in the Community Center for the Bazaar Flipper account upgrade. Tier I reduces tax to 1.125% and tier II to 1%.
                            </CardText>
                            <CardText>
                                <strong>Example:</strong> If you sell an item for 1,000,000 coins, you'll receive 987,500 coins (1.25% = 12,500 coins in tax).
                            </CardText>

                            <CardText>
                                <strong>Minimum sale price = cost per unit ÷ (1 − tax rate).</strong> If you pay 1,000 coins, the default rate gives
                                1,000 ÷ 0.9875 ≈ 1,012.66. Round up to 1,012.7 at one decimal place. Allow extra room for a price move.
                            </CardText>

                            <CardTitle as="h3" className="mt-3">Auction House Tax (Variable)</CardTitle>
                            <CardText>
                                The <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House</a> charges a creation fee and a duration fee up front. For Buy It Now (BIN) the following rates apply to the entire listing price. Check the preview at a price boundary.
                            </CardText>
                            <ul>
                                <li>Items selling for under 10M coins: <strong>1%</strong></li>
                                <li>Items selling for 10M - 100M coins: <strong>2%</strong></li>
                                <li>Items selling for over 100M coins: <strong>2.5%</strong></li>
                            </ul>
                            <CardText>
                                A bidding auction costs 5% of the starting bid plus the duration fee. On either type, collecting a sale above 1M normally costs up to another 1%. The tax cannot reduce the proceeds below 1M.
                            </CardText>
                            <CardText>
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Derpy">Derpy’s QUAD TAXES!!!</a> multiplies Bazaar and AH collection tax by four. AH creation and duration fees stay the same. With no upgrades, a 1,000-coin Bazaar purchase now needs at least 1,052.7 to break even (1,000 ÷ 0.95).
                            </CardText>
                            <CardText>
                                Use the <strong>/cofl ahtax &lt;sellAmount&gt;</strong> command to estimate BIN tax. The command automatically accounts for Derpy's extra costs (it assumes that auctions are claimed during Derpy). See the <Link href="/wiki/mod-commands#ahtaxcommand-alias-t">full command reference</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How to Minimize Tax Impact</CardTitle>

                            <CardTitle as="h3" className="mt-3">1. Always Calculate Net Profit</CardTitle>
                            <CardText>
                                Never look at the gross margin alone. Always factor in taxes before deciding if a flip is profitable.
                            </CardText>
                            <CardText>
                                <strong>Formula for Bazaar at 1.25%:</strong><br />
                                Net Profit = (Sell Price × 0.9875) - Buy Price
                            </CardText>
                            <CardText>
                                <strong>Formula for one BIN between 10M and 100M at normal rates</strong><br />
                                Net profit = (sell price × 0.97) − buy price − duration fee − upgrade costs
                            </CardText>
                            <CardText>
                                Check the assumptions in <Link href="/bazaar">Bazaar Flips</Link> and <Link href="/flipper">AH Flipper</Link>. The spread list uses 1.125%. If a tracker already deducted a fee, leave it out of your manual adjustment.
                            </CardText>

                            <CardTitle as="h3" className="mt-3">2. Use Buy/Sell Orders Instead of Instant Transactions</CardTitle>
                            <CardText>
                                Using orders can improve the prices you get. The tax rate stays the same, and either order can stall.
                            </CardText>
                            <ul>
                                <li><strong>Don't instant buy:</strong> Place a buy order slightly above the current top buy order.</li>
                                <li><strong>Don't instant sell:</strong> Place a sell offer slightly below the current top sell offer.</li>
                            </ul>
                            <CardText>
                                For example, if orders improve your prices by 5–15%, that can cover a 1.25% tax. Check actual bids and offers to see whether that spread exists.
                            </CardText>

                            <CardTitle as="h3" className="mt-3">3. Be patient</CardTitle>
                            <CardText>
                                Allow time for your buy and sell orders to fill rather than rushing to instant trades. The longer you wait, the better prices you can often achieve, further offsetting tax costs.
                            </CardText>
                            <ul>
                                <li>If prices follow a daily pattern, try buying near repeated lows and offering near peaks.</li>
                                <li>When you log in, collect coins from sales, claim filled buy orders and check current prices before placing new orders.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Notable Risks</CardTitle>

                            <CardTitle as="h3" className="mt-3">1. Cancelled Orders</CardTitle>
                            <CardText>
                                If you cancel a Bazaar buy or sell order before it fills, you get the unfilled portion back in coins or items. Any completed sales still incur tax. However, you lose time and opportunity cost. To minimize cancelled orders:
                            </CardText>
                            <ul>
                                <li>Don't place orders too far from the current price—they may never fill.</li>
                                <li>Check volume estimates on our <Link href="/bazaar">Bazaar page</Link> to ensure the item has enough daily trades.</li>
                                <li>Compare the SkyCofl Mod’s completed trades (<code>/cofl bz history</code>) with your own order times.</li>
                            </ul>

                            <CardTitle as="h3" className="mt-3">2. Price Crashes During Holds</CardTitle>
                            <CardText>
                                The biggest transfer loss comes from buying an item and then having its price crash before you can sell it. To minimize this risk:
                            </CardText>
                            <ul>
                                <li>Flip high-volume, stable items rather than volatile ones.</li>
                                <li>Check our <Link href="/topMovers">Top Movers</Link> page or use <strong>/cofl bzmove</strong> to see recent price trends.</li>
                                <li>Use <code>/cofl reminder</code> as a timer to review prices. It does not watch a price threshold.</li>
                                <li>Don't hold items overnight unless you're confident in their stability (for example, check for planned SkyBlock updates).</li>
                            </ul>

                            <CardTitle as="h3" className="mt-3">3. Coin Transfers and Trading</CardTitle>
                            <CardText>
                                Direct player-to-player trades and coin transfers avoid AH listing fees, but they carry significant risk of scams. Only trade directly with players you trust completely, and always double check prices to verify items before accepting. See our <Link href="/guides/how-to-avoid-scams">scam prevention guide</Link> for more details.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Track Everything Automatically</CardTitle>
                            <CardText>
                                Open <code>/cofl flips</code> for auction history and <code>/cofl bz history</code> for Bazaar results. Compare the SkyCofl Mod’s matched trades with your actual receipts. Check expired listings, materials, price drops and unclaimed coins if a total looks wrong.
                            </CardText>
                            <CardText>
                                Learn more in our <Link href="/guides/tracking-profits-automatically">profit tracking guide</Link> and <Link href="/wiki/mod-commands">mod commands reference</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced: Profit calculation examples</CardTitle>
                            <CardText>These hypothetical prices and fill times let you compare costs. Check both sides in game before placing an order. A large instant sale can fill against several lower bids.</CardText>

                            <CardTitle as="h3">Bazaar flip (high volume, low margin)</CardTitle>
                            <ul>
                                <li>Buy 64 × Sugar Cane @ 1,000 coins = 64,000 coins spent</li>
                                <li>Sell 64 × Sugar Cane @ 1,100 coins = 70,400 coins gross</li>
                                <li>Bazaar tax (1.25%): 70,400 × 0.0125 = 880 coins</li>
                                <li><strong>Net profit: 70,400 − 880 − 64,000 = 5,520 coins (8.6% return on cost)</strong></li>
                                <li>Coins/flip: 5,520 (fast, maybe 20 min)</li>
                            </ul>

                            <CardTitle as="h3">Auction House flip (unique item, high margin)</CardTitle>
                            <ul>
                                <li>Buy rare pet @ 50M coins (mid-tier)</li>
                                <li>Sell rare pet @ 65M coins</li>
                                <li>Creation at 2% costs 1.3M. Collection at 1% costs 650,000.</li>
                                <li><strong>First listing</strong> — 65M − 1.3M − 650k − 50M = 13.05M profit minus the duration fee.</li>
                                <li>If you hold for 2–5 days and need a second identical listing, profit falls to 11.75M minus both duration fees.</li>
                            </ul>

                            <CardTitle as="h3">Example: Smart order placement (beats fees)</CardTitle>
                            <ul>
                                <li>Place buy order @ 990 coins (1% below instant-buy wall)</li>
                                <li>Wait 10–20 min for fill</li>
                                <li>Later, place a sell offer at 1,120 when instant-sell is 1,100 (about 1.8% higher)</li>
                                <li>Wait 15–30 min for fill</li>
                                <li>Gross profit of 130 coins per unit, or 13.13% of cost</li>
                                <li>Tax of 1,120 × 1.25% = 14 coins per unit</li>
                                <li><strong>Net profit of 116 coins per unit, or 11.72% of cost</strong></li>
                                <li>Buying instantly at 1,000 and later selling instantly at 1,100 nets 86.25. Both orders filling improves this by about 34%.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Common flipping tax mistakes</CardTitle>

                            <CardTitle as="h3">❌ Mistake 1: Ignoring the 1.25% Bazaar fee</CardTitle>
                            <CardText>
                                <strong>Wrong thinking:</strong> "5% margin = 50k profit on 1M sale"
                                <br />
                                <strong>Correct thinking:</strong> "5% margin − 1.25% tax = 3.75% net = 37.5k profit on 1M sale"
                                <br />
                                A 2% gross margin on the sale still leaves 0.75% after this tax. A 1% gross margin loses 0.25%.
                            </CardText>

                            <CardTitle as="h3">❌ Mistake 2: Instant-buying + instant-selling (check the spread first)</CardTitle>
                            <CardText>
                                Using instant trades is convenient but expensive. You're paying the market's bid-ask spread on entry and exit.
                                <br />
                                <strong>Fix:</strong> Slow down. Place orders. Wait 10–30 min for fills. Capture the spread instead of losing it.
                            </CardText>

                            <CardTitle as="h3">❌ Mistake 3: Holding during price crashes</CardTitle>
                            <CardText>
                                You bought sugar cane @ 1,000 with plan to sell @ 1,100. Then a new farming event makes sugar cane crash to 900.
                                <br />
                                At 900 the tax is 11.25. You keep 888.75 and lose <strong>111.25 coins per unit, or 7,120 for the stack</strong>.
                                <br />
                                <strong>Prevention:</strong> Avoid holding during unknown events. Use <Link href="/topMovers">Top Movers</Link> to spot early crashes.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Tax optimization checklist</CardTitle>

                            <CardTitle as="h3">Example thresholds to check before every flip</CardTitle>
                            <ul>
                                <li>☐ Have I calculated net profit after taxes? (Verify the rate and relisting costs)</li>
                                <li>☐ Is my net margin above 2% (Bazaar) or 3% (AH)? If not, skip.</li>
                                <li>☐ Can I use buy/sell orders instead of instant? (Would a 5–10% improvement justify waiting?)</li>
                                <li>☐ Is Derpy mayor active? (If yes you can still buy and resell the flip but you may want to wait for claiming)</li>
                                <li>☐ Have I checked <Link href="/topMovers">Top Movers</Link>? (Avoid items with &gt;5% volatility in 24h)</li>
                                <li>☐ Will this item hold its value overnight? (If not, finish flip before log off)</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">FAQ: Taxes and losses</CardTitle>

                            <CardTitle as="h3">Is the 1.25% Bazaar tax unavoidable?</CardTitle>
                            <CardText>
                                Bazaar Flipper I and II reduce it by 0.125 and 0.25 percentage points respectively. Claiming manually or through a mod gives no discount. Even a 3–10% price improvement from orders only helps if they fill.
                            </CardText>

                            <CardTitle as="h3">When should I use Auction House despite higher taxes?</CardTitle>
                            <CardText>
                                Use the AH when the extra profit covers the fees and the time your coins are tied up. Check where the item can actually be sold.
                                <br />
                                With a gross margin of 50% of a 20M BIN sale, subtract 2% creation and 1% collection to keep 47% before duration. A 5% gross margin on a Bazaar sale leaves 3.75% at base tax.
                                <br />
                                At a 5M budget, even an AH margin twice the available Bazaar margin can lose out if you could finish several Bazaar trades in the same time.
                            </CardText>

                            <CardTitle as="h3">What's the biggest source of loss: taxes or price crashes?</CardTitle>
                            <CardText>
                                A 20–50% price crash can outweigh normal fees. On a thin spread, tax alone can turn a profit into a loss. Check both.
                            </CardText>

                            <CardTitle as="h3">If I cancel an order, do I lose money?</CardTitle>
                            <CardText>
                                <strong>No direct fee,</strong> but if you relist an item on the auction house you will have to pay the listing fee again.
                                On the Bazaar you have a maximum amount of coin value that you can create orders for per day, so replacing orders will be impossible if you do it a lot. Only cancel if item is tanking or order won't fill in reasonable time (&gt;1h).
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides</CardTitle>
                            <ul>
                                <li><Link href="/guides/how-to-flip">How to Flip</Link> — mechanics review</li>
                                <li><Link href="/guides/tracking-profits-automatically">Track Profits Automatically</Link> — SkyCofl Mod setup</li>
                                <li><Link href="/guides/how-to-avoid-scams">How to Avoid Scams</Link></li>
                                <li><Link href="/mayor#mayor-flips">Mayor Flips</Link> — see mayor perks affecting prices</li>
                                <li><Link href="/topMovers">Top Movers</Link> — avoid volatile items</li>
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
