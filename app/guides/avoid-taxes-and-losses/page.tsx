import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-04-19";
const LAST_UPDATED_LABEL = "April 19, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Minimize Flipping Taxes & Losses | Bazaar Fees, AH Tax, Price Crashes",
    "Master tax minimization: Bazaar 1.25%, AH 1%–2.5%, Derpy discount. Avoid price crashes, cancelled orders, scams. Use order strategy to beat fees.",
    undefined,
    [],
    undefined,
    getCanonicalUrl('/guides/avoid-taxes-and-losses')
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
                                Every item sold on the Bazaar is subject to a <strong>1.25% tax</strong> on the sell price. This is automatically deducted when you collect your coins from a sell order.
                                This can be reduced to 1.125% by claiming a free cummunity upgrade and further via a paid cumminity upgrade option with the NPC Elisabeth.
                            </CardText>
                            <CardText>
                                <strong>Example:</strong> If you sell an item for 1,000,000 coins, you'll receive 987,500 coins (1.25% = 12,500 coins in tax).
                            </CardText>

                            <CardTitle as="h3" className="mt-3">Auction House Tax (Variable)</CardTitle>
                            <CardText>
                                The Auction House has a more complex tax structure that depends on the sell price, for BIN auctions its:
                            </CardText>
                            <ul>
                                <li>Items selling for under 10M coins: <strong>1%</strong></li>
                                <li>Items selling for 10M - 100M coins: <strong>2%</strong></li>
                                <li>Items selling for over 100M coins: <strong>2.5%</strong></li>
                            </ul>
                            <CardText>
                                During <strong>Derpy Mayor</strong> events, Auction House claiming taxes increase. This affects the claim portion of AH fees (typically on higher-value items), so be sure to account for the higher claiming cost when estimating net profit on items above 1M in price.
                            </CardText>
                            <CardText>
                                Use the <strong>/cofl ahtax &lt;sellAmount&gt;</strong> command to calculate the exact tax for any sell amount (BIN auctions). The command automatically accounts for Derpy's extra costs (it assumes that auctions are claimed within derpy). See the <Link href="/wiki/docs/mod-commands#ahtaxcommand-alias-t">full command reference</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How to Minimize Tax Impact</CardTitle>

                            <CardTitle as="h3" className="mt-3">1. Always Calculate Net Profit</CardTitle>
                            <CardText>
                                Never look at the gross margin alone. Always factor in taxes before deciding if a flip is profitable.
                            </CardText>
                            <CardText>
                                <strong>Formula for Bazaar:</strong><br />
                                Net Profit = (Sell Price × 0.9875) - Buy Price
                            </CardText>
                            <CardText>
                                <strong>Formula for Auction House (simplified for over 10M):</strong><br />
                                Net Profit = (Sell Price × 0.97) - Buy Price
                            </CardText>
                            <CardText>
                                Our <Link href="/bazaar">Bazaar Flips</Link> and <Link href="/flipper">AH Flipper</Link> tools automatically calculate net profit after taxes, so you always see accurate profit estimates.
                            </CardText>

                            <CardTitle as="h3" className="mt-3">2. Use Buy/Sell Orders Instead of Instant Transactions</CardTitle>
                            <CardText>
                                While using buy and sell orders doesn't reduce taxes, it dramatically improves your margins by getting better prices. The improved margins more than compensate for the tax:
                            </CardText>
                            <ul>
                                <li><strong>Don't instant buy:</strong> Place a buy order slightly above the current top buy order.</li>
                                <li><strong>Don't instant sell:</strong> Place a sell offer slightly below the current top sell offer.</li>
                            </ul>
                            <CardText>
                                This strategy alone can improve your margins by 5-15%, which far exceeds the 1.25% Bazaar tax.
                            </CardText>

                            <CardTitle as="h3" className="mt-3">3. Be patient</CardTitle>
                            <CardText>
                                Allow time for your buy and sell orders to fill rather than rushing to instant trades. The longer you wait, the better prices you can often achieve, further offsetting tax costs.
                            </CardText>
                            <ul>
                                <li>Prices often swing intra day so you may want to place both buy and sell orders at repeating peaks</li>
                                <li>Each time you log on you just collect the coins from sold items and items from filled buy orders and set up new orders</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Noteable Risks</CardTitle>

                            <CardTitle as="h3" className="mt-3">1. Cancelled Orders</CardTitle>
                            <CardText>
                                If you cancel a Bazaar buy or sell order before it fills, you get your coins/items back with no penalty. However, you lose time and opportunity cost. To minimize cancelled orders:
                            </CardText>
                            <ul>
                                <li>Don't place orders too far from the current price—they may never fill.</li>
                                <li>Check volume estimates on our <Link href="/bazaar">Bazaar page</Link> to ensure the item has enough daily trades.</li>
                                <li>Use the SkyCofl Mod's automatic tracking to see average fill times for your orders.</li>
                            </ul>

                            <CardTitle as="h3" className="mt-3">2. Price Crashes During Holds</CardTitle>
                            <CardText>
                                The biggest transfer loss comes from buying an item and then having its price crash before you can sell it. To minimize this risk:
                            </CardText>
                            <ul>
                                <li>Flip high-volume, stable items rather than volatile ones.</li>
                                <li>Check our <Link href="/topMovers">Top Movers</Link> page or use <strong>/cofl bzmove</strong> to see recent price trends.</li>
                                <li>Set price alerts using <strong>/cofl reminder</strong> for items you're currently holding.</li>
                                <li>Don't hold items overnight unless you're confident in their stability (eg not related to planed skyblock updates).</li>
                            </ul>

                            <CardTitle as="h3" className="mt-3">3. Coin Transfers and Trading</CardTitle>
                            <CardText>
                                Direct player-to-player trades and coin transfers have no tax, but they carry significant risk of scams. Only trade directly with players you trust completely, and always double check prices to verify items before accepting. See our <Link href="/guides/how-to-avoid-scams">scam prevention guide</Link> for more details.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Track Everything Automatically</CardTitle>
                            <CardText>
                                The <strong>SkyCofl Mod</strong> automatically tracks all your flips and calculates the exact profit after taxes. Use <strong>/cofl flips</strong> to review your flip history and see which items are actually profitable after all fees. The mod also tracks any losses from price crashes or auction relisting fees, giving you a complete financial picture.
                            </CardText>
                            <CardText>
                                Learn more in our <Link href="/guides/tracking-profits-automatically">profit tracking guide</Link> and <Link href="/wiki/docs/mod-commands">mod commands reference</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced: Profit calculation examples</CardTitle>

                            <CardTitle as="h3">Bazaar flip (high volume, low margin)</CardTitle>
                            <ul>
                                <li>Buy 64 × Sugar Cane @ 1,000 coins = 64,000 coins spent</li>
                                <li>Sell 64 × Sugar Cane @ 1,100 coins = 70,400 coins gross</li>
                                <li>Bazaar tax (1.25%): 70,400 × 0.0125 = 880 coins</li>
                                <li><strong>Net profit: 70,400 − 880 − 64,000 = 5,520 coins (8.6% net margin)</strong></li>
                                <li>Coins/flip: 5,520 (fast, maybe 20 min)</li>
                            </ul>

                            <CardTitle as="h3">Auction House flip (unique item, high margin)</CardTitle>
                            <ul>
                                <li>Buy rare pet @ 50M coins (mid-tier)</li>
                                <li>Sell rare pet @ 65M coins</li>
                                <li>AH tax (2.5% for &gt;10M): 65M × 0.025 = 1.625M coins</li>
                                <li><strong>Net profit: 65M − 1.625M − 50M = 13.375M (26.75% net margin)</strong></li>
                                <li>But holds 2–5 days (lower coins/hour)</li>
                            </ul>



                            <CardTitle as="h3">Example: Smart order placement (beats fees)</CardTitle>
                            <ul>
                                <li>Place buy order @ 990 coins (1% below instant-buy wall)</li>
                                <li>Wait 10–20 min for fill</li>
                                <li>Place sell offer @ 1,120 coins (2% above instant-sell wall)</li>
                                <li>Wait 15–30 min for fill</li>
                                <li>Gross margin: 13% = 130 coins per unit</li>
                                <li>Tax (1.25%): −14.4 coins per unit</li>
                                <li><strong>Net: 115.6 coins per unit = 11.7% net margin</strong></li>
                                <li><strong>Improvement: +34% more profit than instant trades!</strong></li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Common flipping tax mistakes</CardTitle>

                            <CardTitle as="h3">❌ Mistake 1: Ignoring the 1.25% Bazaar fee</CardTitle>
                            <CardText>
                                <strong>Wrong thinking:</strong> "5% margin = 50k profit on 1M sale"
                                <br />
                                <strong>Correct thinking:</strong> "5% margin − 1.25% tax = 3.75% net = 37.5k profit on 1M sale"
                                <br />
                                <strong>Impact:</strong> Flipping "breakeven" items (2% margin) actually loses money after fees!
                            </CardText>

                            <CardTitle as="h3">❌ Mistake 2: Instant-buying + instant-selling (giving away 10%+ of margin)</CardTitle>
                            <CardText>
                                Using instant trades is convenient but expensive. You're paying the market's bid-ask spread on entry and exit.
                                <br />
                                <strong>Fix:</strong> Slow down. Place orders. Wait 10–30 min for fills. Capture the spread instead of losing it.
                            </CardText>

                            <CardTitle as="h3">❌ Mistake 4: Holding during price crashes</CardTitle>
                            <CardText>
                                You bought sugar cane @ 1,000 with plan to sell @ 1,100. Then a new farming event makes sugar cane crash to 900.
                                <br />
                                <strong>Loss:</strong> −100 coins per unit + 1.25% tax on whatever you finally sell it for = −11.25 coins/unit minimum = −13.75 coins/unit total impact.
                                <br />
                                <strong>Prevention:</strong> Avoid holding during unknown events. Use <Link href="/topMovers">Top Movers</Link> to spot early crashes.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Tax optimization checklist</CardTitle>

                            <CardTitle as="h3">Before every flip, ask:</CardTitle>
                            <ul>
                                <li>☐ Have I calculated net profit after taxes? (Use our tools—they auto-calculate)</li>
                                <li>☐ Is my net margin above 2% (Bazaar) or 3% (AH)? If not, skip.</li>
                                <li>☐ Can I use buy/sell orders instead of instant? (Usually +5–10% profit)</li>
                                <li>☐ Is Derpy mayor active? (If yes you can still buy and resell the flip but you may want to wait for claiming)</li>
                                <li>☐ Have I checked <Link href="/topMovers">Top Movers</Link>? (Avoid items with &gt;5% volatility in 24h)</li>
                                <li>☐ Will this item hold its value overnight? (If not, finish flip before log off)</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">FAQ: Taxes and losses</CardTitle>

                            <CardTitle as="h3">Is the 1.25% Bazaar tax unavoidable?</CardTitle>
                            <CardText>
                                <strong>Almost. </strong>You can reduce from 1.25% to 1.125% by claiming orders manually via Mod, but it's marginal (0.125%). The primary way to "beat" taxes is through better order placement, which increases margins by 3–10%.
                            </CardText>

                            <CardTitle as="h3">When should I use Auction House despite higher taxes?</CardTitle>
                            <CardText>
                                When the margin opportunity exceeds the tax penalty. Also most expensive items are only sellable on the AH.
                                <br />
                                <strong>Example:</strong> 50% AH margin (tax 2.5%) = 47.5% net &gt;&gt; 5% Bazaar margin (tax 1.25%) = 3.75% net
                                <br />
                                <strong>Rule:</strong> AH wins when margin &gt; 2× Bazaar available margin. At 5M+ capital, this flips.
                            </CardText>

                            <CardTitle as="h3">What's the biggest source of loss: taxes or price crashes?</CardTitle>
                            <CardText>
                                <strong>Price crashes.</strong> Taxes are 1–2.5%. Crashes can be 20–50%. Avoid volatility &gt;&gt; optimize taxes.
                            </CardText>

                            <CardTitle as="h3">If I cancel an order, do I lose money?</CardTitle>
                            <CardText>
                                <strong>No direct fee,</strong> but if you relist an item on the auction house you will have to pay the listing fee again.
                                On the bazaar you have a maximum amount of coin value that you can create orders for per day, so replacing orders will be impossible if you do it a lot. Only cancel if item is tanking or order won't fill in reasonable time (&gt;1h).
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
