import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "How to flip items in Hypixel SkyBlock",
    "Compare Bazaar bids and offers, value an Auction House BIN from sold items, and calculate the most you can pay before committing coins.",
    undefined,
    [],
    "How to flip items in Hypixel SkyBlock",
    getCanonicalUrl("/guides/how-to-flip")
);

export default function HowToFlipPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to Flip Items in Hypixel SkyBlock</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                This Hypixel SkyBlock flipping guide covers the two main markets: Bazaar flipping for fast, high-volume buy-order trades and Auction House flipping for slower, higher-margin item deals. Flipping works by buying below market value, accounting for fees, and relisting where real buyers already exist. Use <Link href="/bazaar">Bazaar Flips</Link> to find high-volume, affordable items for your first 10 flips.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Step-by-step: Bazaar flipping</CardTitle>
                            <CardText>
                                The <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar</a> opens at SkyBlock Level 7. Start with identical, stackable items. Allow 30–90 minutes for practice. All times and percentage targets below are examples to test against your own fills.
                            </CardText>
                            <ol>
                                <li>
                                    <strong>Pick an item:</strong> Open <Link href="/bazaar">Bazaar Flips</Link>, sort by "Volume ⇩", and choose an item with 10k+ volume/day (70k weekly) and a 3%+ margin after fees. Example: Enchanted Sugar Cane, Wheat, or Bone.
                                </li>
                                <li>
                                    <strong>Place a buy order.</strong> Select your item and choose Create Buy Order. A bid 1–5% below a 1,000 instant-buy price would be 950–990 coins. Compare it with the highest current bid before submitting.
                                </li>
                                <li>
                                    <strong>Wait for fills.</strong> Your order fills as players instant-sell to your bid. Check Manage Orders every 10–30 minutes. Use <Link href="/wiki/mod-commands#bazaarcommand-alias-bz">/cofl bazaar</Link> to track a plan.
                                </li>
                                <li>
                                    <strong>Place a sell offer.</strong> Claim the items, recheck both sides and choose Create Sell Offer. If instant-sell has risen to 1,100 and the lowest offer is 1,150, you might try 1,130–1,150. Leave room for tax.
                                </li>
                                <li>
                                    <strong>Collect profit:</strong> When your items sell, claim the coins from Bazaar. Net profit = (sell price × 0.9875) − buy price. The 0.9875 factor accounts for the 1.25% Bazaar fee (1.125% with Bazaar Flipper I or 1% with II).
                                </li>
                            </ol>

                            <CardTitle as="h3">Why use orders instead of instant trades?</CardTitle>
                            <CardText>
                                Instant-buy and instant-sell prices are set by the lowest seller and highest buyer. Using orders, you place yourself between these walls and capture the spread. Here the market moves between two snapshots.
                            </CardText>
                            <ul>
                                <li><strong>When buying</strong> — instant-buy 1,000 coins (you pay sellers' price)</li>
                                <li>Top buy order: 950 coins (your competition)</li>
                                <li><strong>Your buy order: 970 coins</strong> (better than 950, cheaper than 1,000)</li>
                                <li><strong>Later, when selling</strong> — top sell offer 1,150 coins (your competition)</li>
                                <li><strong>Your sell offer: 1,130 coins</strong> (cheaper than 1,150, better than instant-sell)</li>
                                <li>Instant-sell: 1,100 coins (you accept buyers' low price)</li>
                            </ul>
                            <CardText>
                                Buying at 970 and selling at 1,130 earns 160 gross or about 145.88 net per item at 1.25% tax. Instant trades across those same two times earn 100 gross or 86.25 net. The 60% gross improvement depends on both orders filling. Selling immediately into the original 950 bid would lose coins.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Step-by-step: Auction House flipping</CardTitle>
                            <CardText>
                                The <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House">Auction House</a> handles individual items such as pets and reforged gear. Compare rarity, upgrades, pet level, skin and held item. A 12-hour to 7-day holding period can tie up a large share of your purse.
                            </CardText>
                            <ol>
                                <li>
                                    <strong>Find undervalued auctions:</strong> Use <Link href="/flipper">AH Flipper</Link> to look for candidates, for example 10% below comparable recent sales. Look for "BIN" (Buy It Now) auctions for instant purchases.
                                </li>
                                <li>
                                    <strong>Win the auction.</strong> Inspect the item before buying a BIN. For timed auctions set a hard maximum. Bidding in the last five seconds can extend the auction and other players can still outbid you.
                                </li>
                                <li>
                                    <strong>Relist at market price:</strong> Check recent sales for similar items (same pet level, reforge, enchants). Test whether listing 2–5% below a comparable BIN would still cover fees and your target profit.
                                </li>
                                <li>
                                    <strong>Wait for sale.</strong> Budget 12–48h for popular pets or desirable rolls and 3–7 days for niche items as a starting guess. Review after two days and include another listing fee if the auction expires.
                                </li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">A maximum bid you can check</CardTitle>
                            <CardText>
                                A December 7, 2026 SkyCofl capture of Manage Auctions showed a <Link href="/item/JUMBO_BACKPACK_UPGRADE">Jumbo Backpack Upgrade</Link> sold
                                for 5,372,004 coins alongside several still for sale at that price. Those listings competed with one another. Only the sold entry confirmed a buyer.
                            </CardText>
                            <CardText>
                                Suppose comparable sales today support a 5.3M BIN. At the normal 1% creation and 1% collection rates, that leaves 5,194,000 before duration.
                                For 300,000 profit, pay at most <strong>4,894,000 minus the duration fee</strong>. If you expect another listing, subtract its creation and duration fees too.
                            </CardText>
                            <CardText>
                                Check <Link href="/wiki/auction-house">how to compare listings</Link> and <Link href="/guides/skyblock-flip-tracker">review completed flips</Link> before increasing your budget.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Core principles for both markets</CardTitle>
                            <CardText>
                                The best items to flip are not always the items with the biggest visible spread. Strong flips usually combine enough margin, enough volume, predictable demand, and a clear exit price. Before buying, check whether similar items actually sell and whether the price has moved sharply in the last day.
                            </CardText>
                            <CardTitle as="h3">1. Volume beats margin (for beginners)</CardTitle>
                            <CardText>
                                For equal capital and after fees, a 3% margin on an item that flips 10 times/day earns more than a 50% margin on an item that sells once/week. Check whether you can actually complete ten sales.
                            </CardText>

                            <CardTitle as="h3">2. Timing matters</CardTitle>
                            <CardText>
                                <strong>Bazaar.</strong> Compare your own fills at 3–9pm and 2–8am EST. Record competition as well as trading volume.
                                <br />
                                <strong>AH.</strong> Compare Thursday–Sunday listings with Monday morning. Check recent sales for the specific item before choosing a time.
                            </CardText>

                            <CardTitle as="h3">3. Account for fees and taxes</CardTitle>
                            <CardText>
                                <strong>Bazaar fee:</strong> 1.25% on sell offers (1.125% or 1% with the account upgrade). At the base rate calculate net profit: (sell price × 0.9875) − buy price.
                                <br />
                                <strong>AH fees.</strong> The seller pays a nonrefundable creation fee plus duration, and may pay collection tax. Check <Link href="/guides/avoid-taxes-and-losses">the listing tiers</Link> before you buy.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced tips</CardTitle>
                            <ul>
                                <li>
                                    <strong>Diversify across 5–10 items:</strong> Don't put all capital in one flip. Spread risk across multiple Bazaar items or AH categories (pets, armor, weapons).
                                </li>
                                <li>
                                    <strong>Use <Link href="/topMovers">Top Movers</Link></strong> to avoid volatile items. Skip items with 20%+ price swings in 24h (sign of manipulation or events).
                                </li>
                                <li>
                                    <strong>Track your flips:</strong> Use SkyCofl's history or a spreadsheet. If an item loses money 3 times in a row, blacklist it and find alternatives.
                                </li>
                                <li>
                                    <strong>Reinvest profits:</strong> Assume a hypothetical 5% net gain every day. Example: 1M capital → 1.05M (5% profit) → 1.1025M next day. 30 days = about 4.32M total (332% gain). Losing days and unsold stock reduce that figure.
                                </li>
                                <li>
                                    <strong>Start with Bazaar, graduate to AH:</strong> Master Bazaar mechanics (orders, fees, volume) before tackling AH's unique item valuation.
                                </li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>
                            <CardText>These planning examples use the original guide’s estimates. Time your own orders to check them.</CardText>
                            <CardTitle as="h3">How long does a Bazaar flip take?</CardTitle>
                            <CardText>
                                <strong>Fast items (high volume):</strong> 30–90 minutes total (10–30 min buy fill + 20–60 min sell fill).
                                <br />
                                <strong>Slower items:</strong> 2–6 hours during off-peak.
                                <br />
                                Check Manage Orders for fills. See <Link href="/guides/getting-started-with-flipping">how to handle a partial fill</Link>.
                            </CardText>

                            <CardTitle as="h3">How long does an AH flip take?</CardTitle>
                            <CardText>
                                <strong>BIN sniping:</strong> Instant purchase, 12–48h to resell.
                                <br />
                                <strong>Auction sniping:</strong> Wait for auction end (for example, 7d), then 24–72h to resell.
                                <br />
                                Total cycle: 1–10 days depending on item rarity.
                            </CardText>

                            <CardTitle as="h3">What if my Bazaar orders don't fill?</CardTitle>
                            <CardText>
                                <strong>Buy order not filling:</strong> Check if you can afford to raise your bid 1–2% to match the buy wall. If still no fills after 2 hours, item may have low activity — cancel and pick a higher-volume item.
                                <br />
                                <strong>Sell offer not filling:</strong> Check the cost of lowering your price 1–2% to undercut the sell wall. Check <Link href="/topMovers">Top Movers</Link> — if item crashed 10%+, compare the instant-sale proceeds with the cost of waiting.
                            </CardText>

                            <CardTitle as="h3">Should I flip Bazaar or AH first?</CardTitle>
                            <CardText>
                                <strong>Bazaar first.</strong> It's faster, more liquid, and easier to learn. AH requires deeper item knowledge (reforges, pet levels, enchant values) and longer holding periods.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — live profit estimates and volume data</li>
                                <li><Link href="/flipper">AH Flipper</Link> — undervalued auction finder</li>
                                <li><Link href="/topMovers">Top Movers</Link> — track price volatility</li>
                                <li><Link href="/guides/bazaar-vs-auction-house">Bazaar vs. Auction House</Link> — detailed comparison</li>
                                <li><Link href="/guides/getting-started-with-flipping">Getting Started with Flipping</Link></li>
                                <li><Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link></li>
                            </ul>

                            <CardTitle as="h3" className="mt-4">Real-World Flipping Concepts</CardTitle>
                            <CardText>
                                If you enjoy the mechanics of flipping in games like SkyBlock, you might be interested in applying these same principles to real life. <a href="https://ane.deals/flipper" target="_blank" rel="noopener noreferrer">Ane Deals Flipper</a> is an excellent resource for real-world flipping. While <strong>not</strong> a gaming tool, Ane Deals specializes in helping users identify profitable margins for physical items such as cars, couches, electronics, comic books, and vintage Pokemon cards. By understanding sell-through rates, competition analysis, and local market demand through Ane Deals, you can transition your digital auction house skills into practical, real-world profit.
                            </CardText>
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
