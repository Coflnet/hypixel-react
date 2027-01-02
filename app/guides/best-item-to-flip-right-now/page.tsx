import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Best Items to Flip Right Now | Hypixel SkyBlock Bazaar",
    "Find current Bazaar flip candidates, check recent price moves, and confirm the in-game order book before spending coins.",
    undefined,
    [],
    "What is the best item to flip right now?",
    getCanonicalUrl("/guides/best-item-to-flip-right-now")
);

export default function BestItemToFlipRightNowPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">What is the Best Item to Flip Right Now?</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Open <Link href="/bazaar">Bazaar Flips</Link> for current candidates. The best item can change as prices and competition shift. Check the in-game prices and quantities before spending coins.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">3 Ways to Find the Best Flips RIGHT NOW</CardTitle>

                            <CardTitle as="h3">1. SkyCofl Bazaar Flips (Spread and Volume)</CardTitle>
                            <CardText>
                                <strong>Start here.</strong> The <Link href="/bazaar">Bazaar Flips page</Link> ranks candidates by estimated profit per hour using price spreads and historical trading activity.
                            </CardText>
                            <CardText>
                                <strong>How to use it:</strong>
                            </CardText>
                            <ul>
                                <li><strong>Sort by Profit/Hour:</strong> Use the estimate to shortlist candidates. Check your own expected profit after tax.</li>
                                <li><strong>Sort by Volume ⇩:</strong> Look for more active items, then check how many units are competing at your intended price.</li>
                                <li><strong>Check the buy and sell walls:</strong> Compare the top buy orders and sell offers. A wide gap only helps if you can fill both sides.</li>
                                <li><strong>Verify liquidity:</strong> Use 1M+ and &lt;100k units/day as example volume screens. Check both instant buys and instant sells, and compare the activity with your proposed quantity.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Mechanics">Bazaar Advanced mode</a></li>
                            </ul>
                            <CardText>
                                <strong>Pro tip:</strong> Use <code>/cofl bazaar &lt;item&gt;</code> in game to search the SkyCofl mod&apos;s flip list. Without Starter Premium the list shows a sample and a search hides the two top entries. Hover the result for price, fee, profit per hour, and sales-volume estimates.{" "}<Link href="/wiki/bazaar-flips#searching-and-paging-the-spread-list">Bazaar command reference</Link>
                            </CardText>

                            <CardTitle as="h3">2. Top Movers (Spotting Market Trends)</CardTitle>
                            <CardText>
                                The <Link href="/topMovers">Top Movers page</Link> shows 24-hour and 30-day price changes and 24-hour traded volume. Use it to spot recent moves, then open the item history to check when the change started.
                            </CardText>
                            <CardText>
                                <strong>How to interpret Top Movers:</strong>
                            </CardText>
                            <ul>
                                <li><strong>Price up 10% or more:</strong> Watch for sustained trades near the new price before buying.</li>
                                <li><strong>Price down 10% or more:</strong> If you expect a recovery, check what caused the drop and estimate your downside first.</li>
                                <li><strong>High volume spikes:</strong> If an item trades at twice its usual volume, check whether demand, supply, or both changed before committing.</li>
                                <li><strong>Possible manipulation:</strong> A 50% jump on low volume or a <strong>Seems Manipulated</strong> flag is a reason to compare the historical price range with current trades. Skip it if you cannot explain the move.</li>
                            </ul>
                            <CardText>
                                <strong>Warning:</strong> Don't chase spikes blindly. Use SkyCofl's price history to understand if this is a lasting trend or a temporary pump.
                            </CardText>

                            <CardTitle as="h3">3. Premium Bazaar Flips (Demand-Based Analysis)</CardTitle>
                            <CardText>
                                <Link href="/premiumBazaar">Premium Bazaar</Link> uses the order book and recent trading activity for <strong>demand-based estimates</strong>. Compare its suggested prices, estimated sales per hour, and update time with the current in-game market.
                            </CardText>
                            <CardText>
                                <strong>How to compare:</strong> If you are screening for 3–8% margins, check both the estimated profit and the quantity you could reasonably sell.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Finding Untapped Markets (Advanced Strategy)</CardTitle>

                            <CardTitle as="h3">Watch for Game Updates</CardTitle>
                            <CardText>
                                <strong>Major game updates can change prices quickly.</strong> Look for recipes and requirements that change what players need, and check whether new sources also increase supply.
                            </CardText>
                            <CardText>
                                <strong>Example scenarios:</strong>
                            </CardText>
                            <ul>
                                <li>New dungeon tier released? Check combat items. Model what a 20–50% move in either direction would do to your trade.</li>
                                <li>Farming update? Check seeds, enchanted books, and farming gear against the changes.</li>
                                <li>Nether update? Compare prices and order activity for materials affected by the update.</li>
                            </ul>
                            <CardText>
                                Use <Link href="/topMovers">Top Movers</Link> after updates and check again after 24 hours to see whether prices are still moving.
                            </CardText>

                            <CardTitle as="h3">Evaluate Temporary Item Imbalances</CardTitle>
                            <CardText>
                                A spread of 10% or more on a normally tight item can reflect a temporary imbalance. Check which side moved and whether the exit would still be profitable after tax if prices returned to their usual range. If a buy order stalls and the margin disappears, claim any filled units and cancel the unfilled portion in Manage Orders.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar order management</a>
                            </CardText>

                            <CardTitle as="h3">Seasonal & Event-Based Flipping</CardTitle>
                            <CardText>
                                Seasonal events such as Halloween, Winter Festival, and anniversary events can change prices for related items. Treat 20% as an example margin to test against past prices and current quotes.
                            </CardText>
                            <ul>
                                <li><strong>Event calendar awareness:</strong> Track upcoming Hypixel events to predict demand surges.</li>
                                <li><strong>Inventory positioning:</strong> Start checking prices 2–3 days before the event. Compare with the pre-event range before buying.</li>
                                <li><strong>Plan your exit:</strong> Check whether demand is still present before the event ends and leave time for your sell offer to fill.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">How to Filter Out Bad Flips</CardTitle>
                            <CardText>
                                <strong>Not every flip is worth doing.</strong> Use these filters to avoid wasting capital on low-quality opportunities:
                            </CardText>
                            <ul>
                                <li><strong>Minimum volume:</strong> Try 500k units/day as a starting screen for a list of active markets. Check fill activity at your size before deciding.</li>
                                <li><strong>Margin floor:</strong> Ignore flips with &lt;1.5% margin after taxes. The risk isn't worth it.</li>
                                <li><strong>Spread sanity check:</strong> If the spread is unusually wide, investigate why. It might be manipulation or a dead item.</li>
                                <li><strong>Capital efficiency:</strong> Compare a hypothetical 5% gain on 10M held for days with a 2% gain on 1M held for hours. Measure both net coins earned and net return per coin per day.</li>
                                <li><strong>Track fill rates:</strong> If you buy 10 stacks and only seven sell during your test window, try a smaller batch or a more active item.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Track Your Discoveries & Data</CardTitle>
                            <CardText>
                                Use <code>/cofl bazaar history</code> for tracked Bazaar trades and <code>/cofl flips</code> for Auction House flip history. Keep unsold stock visible when reviewing your results after fees.{" "}<Link href="/wiki/bazaar-flips#bazaar-profit-history">Bazaar profit history</Link> · <Link href="/wiki/mod-commands#flipscommand">Auction House flip history</Link>
                            </CardText>
                            <CardText>
                                <strong>Pro practice:</strong> Every week, review your flip history. Which items made the most profit? Which flips took longest? Use this to refine your strategy and double down on what works.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">One More Thing: The Meta Changes</CardTitle>
                            <CardText>
                                The best flip today might be crowded tomorrow. Recheck the spread, filled quantities, and after-tax proceeds before repeating a trade. For units you already own, compare a revised sell offer with the current instant-sell quote for your full quantity. A fast sale can use multiple buy orders.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Types_of_trades">How Bazaar trades fill</a>
                            </CardText>

                            <hr />
                            <CardTitle as="h2" className="mt-4">FAQ: Finding & Flipping Right Now</CardTitle>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: How often should I check for new flips?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Check prices whenever you are about to place or revise an order. One or two checks a day can suit a slower approach. Check more often during active trading using the SkyCofl website or <code>/cofl bazaar</code> in game.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: Should I flip the highest-margin item?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> In a hypothetical comparison, a 10% net gain on 100M in two weeks earns more coins, while a 2% net gain on 1M in one day earns more per coin per day. Compare <strong>net profit ÷ coins committed ÷ days held</strong> alongside total profit.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: What if an item looks good but I've never flipped it before?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Test small. Buy 1–2 stacks first to verify the item actually sells at the prices you expect. Once you confirm it moves, scale up. Many "good" flips fail because traders didn't account for illiquidity.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: Can I use Top Movers to predict future spikes?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Sometimes. Items in sustained uptrends may continue climbing if demand remains strong. But chasing spikes is risky—they often reverse quickly. Use Top Movers to spot <strong>opportunities</strong>, not to predict the future.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: Should I use Premium Bazaar or stick with free tools?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Start with the spread-based list if you are learning. If you already trade large amounts, such as 50M in daily volume, compare how often the demand-based estimates were useful before deciding whether Premium is worth it for you.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: What spreads should I target as a beginner?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Try 2–5% net margin and 1M+ units/day as starting filters. If you can wait 12–48 hours, use that as a test window and see whether orders actually fill. With practice, you might try 1–2% net margins on active items or 5% or more on slower ones.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: How much capital do I need to flip RIGHT NOW?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> You can start with a small order. With 1M coins, keep some in reserve and test a fraction of the budget. Increase toward 5M or 10M positions only if your budget allows and sales are repeatable. See <Link href="/guides/how-to-start-flipping-with-no-money">How to Start Flipping with No Money</Link> for ways to fund the first trade.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h3">Q: Are there ever "always profitable" items?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Margins change with updates, supply, and competition. Check current quotes before trading an item you know. See <Link href="/guides/largest-bazaar-margins">Largest Bazaar Margins</Link> for more screening ideas.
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
