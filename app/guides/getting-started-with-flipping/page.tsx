import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Your first Bazaar flip | Hypixel SkyBlock",
    "Practice with a small buy order, check the spread on an Enchanted Diamond and handle partial fills before increasing your budget.",
    undefined,
    [],
    "Your first Bazaar flip",
    getCanonicalUrl("/guides/getting-started-with-flipping")
);

export default function GettingStartedWithFlippingPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to Get Started with Flipping?</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Try one affordable, high-volume item first. With 500k–2M coins you can practice across 3–5 items once you have seen both sides fill. Treat an hour as a first practice session. A sale may take longer.
                            </CardText>
                            <CardText>
                                The <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar</a> opens at
                                SkyBlock Level 7 on standard profiles. Visit Bazaar Alley in the Hub or use <code>/bz</code> with an active Booster Cookie.
                                If your purse is empty, <Link href="/guides/how-to-start-flipping-with-no-money">earn your first coins here</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Quick start (set aside 30–60 min)</CardTitle>
                            <ol>
                                <li>Open <Link href="/bazaar">Bazaar Flips</Link> and sort by "Volume ⇩" — pick 3 top items you can afford.</li>
                                <li>Read the highest buy order. If the spread is 3–10%, a bid near that order may be well below instant-buy. Check your net margin before bidding.</li>
                                <li>Check Manage Orders after 5–30 minutes. Claim any filled items.</li>
                                <li>Place a sell offer near the lowest competing offer. Check what instant-selling would cost if you need to exit early.</li>
                                <li>Track profit for 24 hours and adjust sizing if you see losses &gt;3% of capital.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Read the two prices first</CardTitle>
                            <CardText>
                                Open <Link href="/item/ENCHANTED_DIAMOND">Enchanted Diamond</Link> and compare the latest prices with the in-game order book.
                                On December 20, 2026, a <Link href="/wiki/api#bazaar-current-prices">SkyCofl snapshot</Link> showed
                                <strong> 1,201.3 instant sell</strong> and <strong>1,322.6 instant buy</strong>. Use your own quotes for the steps below.
                            </CardText>
                            <ol>
                                <li>Choose <strong>Create Buy Order</strong>. Match the highest bid or improve it slightly. At 1,201.4 each, ten diamonds cost 12,014 coins.</li>
                                <li>Before confirming, estimate a sell offer just below the cheapest offer. At 1,322.5, ten would sell for 13,225 coins.</li>
                                <li>Apply the <Link href="/guides/avoid-taxes-and-losses">normal 1.25% sale tax</Link>. You would keep about 13,060 coins, or <strong>1,046 profit</strong> if both orders fill at those prices.</li>
                                <li>Check <strong>Manage Orders</strong>. Claim the filled items, check the latest bids and offers again, then use <strong>Create Sell Offer</strong>. Verify the item count before submitting.</li>
                                <li>After the sale, claim the coins and compare your actual return with the estimate. Record the time from the first order to the last sale.</li>
                            </ol>
                            <CardText>
                                Clicking Buy Instantly and then Sell Instantly would reverse those prices. You would pay the higher price and receive the lower one, losing coins even before tax.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">What if only four sell?</CardTitle>
                            <CardText>
                                Four cost 4,805.6 coins and would return about 5,224 after tax. That is about 418 coins of realized profit.
                                The remaining six still have 7,208.4 coins tied up in them. Compare the current instant-sale proceeds with that cost before deciding whether to wait.
                            </CardText>
                            <CardText>
                                If the buy order itself stalls, check how many bids are ahead of it. Recalculate before raising your bid.
                                If a higher bid erases the profit, cancel the unfilled portion or wait. Look for another candidate on <Link href="/bazaar">Bazaar Flips</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Core principles for beginners</CardTitle>
                            <CardTitle as="h3">1. Volume beats margin (for your first 10 flips)</CardTitle>
                            <CardText>
                                Compare a 2–5% margin on an item trading 50k+ units/day with a 40% margin on something that sells once a week. Faster turnover lets you reinvest sooner. Check the orders ahead of yours and how many units actually sell before counting on those fills.
                            </CardText>

                            <CardTitle as="h3">2. Start small, scale gradually</CardTitle>
                            <CardText>
                                One sizing rule to try is 10–15% of your purse per flip. With 1M coins, that means 100k–150k each across 3–5 items. Raising one position to 20–30% also doubles the coins exposed if that item crashes.
                            </CardText>

                            <CardTitle as="h3">3. Use buy/sell orders, not instant trades</CardTitle>
                            <CardText>
                                Instant trades cross the spread. Buy orders let you bid lower and sell offers let you ask more. Check back after an hour to see how quickly orders move during busy periods.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced tips</CardTitle>
                            <ul>
                                <li>
                                    <strong>Check <Link href="/topMovers">Top Movers</Link></strong> before flipping — avoid items with sudden 20%+ price swings (sign of manipulation or events).
                                </li>
                                <li>
                                    <strong>Diversify across 5–10 items:</strong> Spreading risk minimizes single-item losses. If one flip tanks, the others buffer your portfolio.
                                </li>
                                <li>
                                    <strong>Reinvest profits daily:</strong> Compound growth is exponential. Flipping 1M → 1.05M → 1.1M daily scales much faster than hoarding profits.
                                </li>
                                <li>
                                    <strong>Use the SkyCofl Mod</strong> for in-game flip alerts. Open <Link href="/wiki/mod-commands#bazaarcommand-alias-bz">/cofl bazaar</Link> and select a plan row to track it.
                                </li>
                                <li>
                                    <strong>Account for fees.</strong> Bazaar Flips assumes 1.125%. With no Bazaar Flipper upgrade, recalculate at 1.25%. Claiming manually gives no discount.
                                </li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>
                            <CardTitle as="h3">How much capital do I need to start?</CardTitle>
                            <CardText>
                                <strong>Example starter budget:</strong> 200k–500k for small flips. The ten-diamond example needs only 12,014.
                                <br />
                                <strong>Comfortable start:</strong> 1M–3M lets you diversify and flip mid-tier items with good volume.
                                <br />
                                You can bootstrap from zero using minions, farming, or NPC flipping to build initial capital.
                            </CardText>

                            <CardTitle as="h3">How long until I see profit?</CardTitle>
                            <CardText>
                                Example time budget for a first flip — 30–90 minutes (buy order fill + sell offer fill).
                                <br />
                                Track results for 3–7 days to see whether you can repeat a profit. Include slow sales and losses.
                            </CardText>

                            <CardTitle as="h3">What if my orders don't fill?</CardTitle>
                            <CardText>
                                Buy orders: check whether you can still earn a profit if you raise your bid (even 1–3%) to match the buy wall.
                                <br />
                                Sell orders: check the cost of lowering your price (1–3%) to match the sell wall or instant-sell if you need capital fast.
                                <br />
                                Check <Link href="/topMovers">Top Movers</Link> — if the item had a sudden price crash, cancel and move capital elsewhere.
                            </CardText>

                            <CardTitle as="h3">Should I flip Auction House (AH) or Bazaar first?</CardTitle>
                            <CardText>
                                <strong>Bazaar first.</strong> A small order is easy to test. AH flipping can have higher margins but requires deeper item knowledge and patience for auctions to end.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — live data with profit and volume sorting</li>
                                <li><Link href="/topMovers">Top Movers</Link> — biggest 24h price changes</li>
                                <li><Link href="/guides/what-is-bazaar-flipping">What is Bazaar Flipping?</Link></li>
                                <li><Link href="/guides/how-to-flip">How to Flip (step-by-step)</Link></li>
                                <li><Link href="/guides/how-to-start-flipping-with-no-money">How to Start Flipping with No Money</Link></li>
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
