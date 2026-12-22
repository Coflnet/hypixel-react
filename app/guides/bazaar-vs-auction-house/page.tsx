import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Bazaar vs Auction House Flipping in Hypixel SkyBlock (2027)",
    "Compare Bazaar order flips with Auction House BIN and timed auctions, including sale taxes, listing costs and how to check an item before buying.",
    undefined,
    [],
    "Bazaar vs Auction House Flipping",
    getCanonicalUrl('/guides/bazaar-vs-auction-house')
);

export default function BazaarVsAuctionHousePage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Bazaar vs Auction House — the short answer</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Bazaar can be easier for beginners and scales with volume. Auction House flips can have wider margins, and buying confidently takes item knowledge (reforges, pet levels, enchants). As one way to start, learn Bazaar order mechanics before trying Auction House items when you have about 5M coins and can value the items you choose.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Quick comparison</CardTitle>
                            <CardText>The time, capital and margin figures are examples for planning. Compare them with current market activity and your completed trades.</CardText>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Feature</th>
                                        <th>Bazaar</th>
                                        <th>Auction House</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Item Type</strong></td>
                                        <td>Commodities sold by the unit, such as <Link href="/item/ENCHANTED_SUGAR_CANE">Enchanted Sugar Cane</Link>, Wheat, or Bone.</td>
                                        <td>Unique items: Pets (leveled), reforged gear, enchanted weapons, dungeon loot</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Flip Speed</strong></td>
                                        <td>Allowing 30–90 min for two fills is one example of a short flip.</td>
                                        <td>Some listings may take multiple days. BIN buyers can purchase after the listing’s brief grace period.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Profit Margin</strong></td>
                                        <td>A 2–8% gross spread is an example to screen. Deduct sale tax at your rate (1.25% by default).</td>
                                        <td>A 10–50% markup is an example to evaluate against comparable sales, listing costs and claim tax.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Volume</strong></td>
                                        <td>Highly active commodities can trade thousands or millions of units in a day. Your orders get a share of that flow.</td>
                                        <td>Demand varies by item and variant. Check how many matching items recently sold.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Example Budget</strong></td>
                                        <td>500k–3M to start, 100M+ for larger positions. Bazaar access requires SkyBlock Level 7.</td>
                                        <td>3M–10M for early purchases, or 500M+ for some high-value pets and gear. Use the actual price of the item you want to buy.</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Complexity</strong></td>
                                        <td>Low: Pick item from <Link href="/bazaar">Bazaar Flips</Link>, place orders, wait</td>
                                        <td>High: Evaluate reforges, enchants, pet XP, compare recent sales, time listings</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Best For</strong></td>
                                        <td>Beginners, low capital (&lt;5M), players who want fast turnover</td>
                                        <td>Experienced flippers, high capital (&gt;5M), players with item knowledge</td>
                                    </tr>
                                </tbody>
                            </table>
                            <CardText>See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar</a> and <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#BIN_(Buy_It_Now)">Auction House</a> wiki pages for access and trade mechanics.</CardText>

                            <CardTitle as="h2" className="mt-4">The Bazaar: Speed & volume</CardTitle>
                            <CardTitle as="h3">How it works</CardTitle>
                            <CardText>
                                The Bazaar is a commodity market where all items of the same type are identical (fungible). One stack of Enchanted Sugar Cane is indistinguishable from another. You profit by:
                            </CardText>
                            <ol>
                                <li>Placing buy orders below the instant-buy price. For example, check whether you can get 1–10% below it while competing with existing buy orders.</li>
                                <li>Waiting for other players to fill your order. Check back after 5–60 min for a first read on activity.</li>
                                <li>Claiming and listing filled items near the cheapest sell offer, which may be 1–10% above the instant-sell price in the example market.</li>
                                <li>Claiming your sale proceeds and deducting acquisition costs. At a 1.25% tax, a 2–8% gross spread leaves about 0.725–6.65% on cost if both legs fill.</li>
                            </ol>

                            <CardTitle as="h3">Advantages</CardTitle>
                            <ul>
                                <li><strong>Fast turnover:</strong> You can reuse the same coins after each sale. Treat 30–90 min per flip or 10–20 turns per day as scenarios to check against actual fills.</li>
                                <li><strong>Low barrier to entry:</strong> Start with 500k–1M capital. Beginner-friendly.</li>
                                <li><strong>High liquidity:</strong> Check candidates with 50K+ units per day for enough flow on both sides.</li>
                                <li><strong>Compounding:</strong> Ten fixed-size flips at 2% net would earn 20% on the starting capital for the day. At a hypothetical compounded 20% per day, 1M would exceed 10M in 13 days.</li>
                            </ul>

                            <CardTitle as="h3">Disadvantages</CardTitle>
                            <ul>
                                <li><strong>Thin margins:</strong> A 2–8% gross spread can get smaller after prices change and you pay tax. The base 1.25% tax applies to sale proceeds. See <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar trading features</a>.</li>
                                <li><strong>Competition:</strong> Popular items have tight spreads due to many flippers.</li>
                                <li><strong>Price volatility:</strong> Mayor changes and updates can move prices. Check how your exit would look if the price dropped 20%.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">The Auction House: Margin & uniqueness</CardTitle>
                            <CardTitle as="h3">How it works</CardTitle>
                            <CardText>
                                The AH lists unique items where each has distinct attributes (reforge, pet level, enchants, dungeon stars). You profit by:
                            </CardText>
                            <ol>
                                <li>Looking for potentially underpriced auctions using <Link href="/flipper">AH Flipper</Link>. Verify whether an apparent 10–50% discount holds up against recent sales of comparable items.</li>
                                <li>Buying a fixed-price BIN (Buy It Now) or bidding on a timed auction. The wiki describes a short purchase grace period for new BINs and extensions for bids near the end of timed auctions. See <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Auction_Manager">Auction House mechanics</a>.</li>
                                <li>Comparing the median sold price with the lowest comparable active listing. Consider a 2–5% undercut if it leaves enough margin after fees.</li>
                                <li>Waiting for a sale. Treat 12 hours to seven days as an example holding window and track the actual time.</li>
                            </ol>

                            <CardTitle as="h3">Advantages</CardTitle>
                            <ul>
                                <li><strong>Potential upside:</strong> Check whether a 10–50% markup can survive fees and sell at a comparable price. Unusually large spreads deserve a closer look at actual sales.</li>
                                <li><strong>Specialist markets:</strong> Knowledge of specific variants may help identify listings other players overlook.</li>
                                <li><strong>Skill-based edge:</strong> Learn reforge values, pet demand, and enchant tiers to estimate comparable prices.</li>
                                <li><strong>Fixed-price sales:</strong> BIN lets you set the asking price upfront and lets a buyer purchase it without waiting for a timed auction to end.</li>
                            </ul>

                            <CardTitle as="h3">Disadvantages</CardTitle>
                            <ul>
                                <li><strong>Slow turnover:</strong> If a flip takes 1–7 days, the purchase price stays tied up until a buyer pays.</li>
                                <li><strong>High capital requirement:</strong> Meta pets cost 10M–100M+. Need reserves to flip multiple items.</li>
                                <li><strong>Listing and claim costs:</strong> BIN listing fees vary with the price. Timed auctions have different listing fees, and a claim tax of up to 1% can apply above 1M coins. For example, a 4.8M purchase relisted and sold at 5M leaves about 100K after the two 50K charges, before any duration or relisting costs. Derpy quadruples claim taxes. See <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House fees</a> and <a href="https://hypixel.net/threads/hypixel-skyblock-patch-notes-0-20-3-better-mayors.5692280/">Hypixel’s mayor patch notes</a>.</li>
                                <li><strong>Steep learning curve:</strong> Learn which reforges add value, optimal pet levels, and useful enchant combinations.</li>
                                <li><strong>Liquidity risk:</strong> Niche items (off-meta pets, outdated gear) can take weeks to sell.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Which should you choose?</CardTitle>
                            <CardTitle as="h3">Start with Bazaar if you:</CardTitle>
                            <ul>
                                <li>Have &lt;3M capital</li>
                                <li>Are new to flipping (first 30 days)</li>
                                <li>Want daily profit (compounding is key)</li>
                                <li>Prefer testing with small, divisible positions</li>
                            </ul>

                            <CardTitle as="h3">Graduate to AH when you:</CardTitle>
                            <ul>
                                <li>Have 5M+ liquid capital (can absorb 1–2 day holds)</li>
                                <li>Understand item stats (reforges, pet abilities, enchant values)</li>
                                <li>Are comfortable with 1–7 day flip cycles</li>
                                <li>Want to see whether individual listings offer better returns than your usual 2–8% Bazaar spread targets</li>
                            </ul>

                            <CardTitle as="h3">Hybrid strategy example (10M+ capital)</CardTitle>
                            <CardText>
                                Try a 60/40 split as a starting allocation:
                            </CardText>
                            <ul>
                                <li><strong>60% in Bazaar flips:</strong> Use smaller orders and track how quickly coins become available again.</li>
                                <li><strong>40% in AH flips:</strong> High-margin plays, 1–3 active listings at a time</li>
                            </ul>
                            <CardText>
                                This balances speed (Bazaar) with margin (AH). Bazaar profits fund AH capital; AH windfalls boost Bazaar volume.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>
                            <CardTitle as="h3">Can I make more total profit with Bazaar or AH?</CardTitle>
                            <CardText>
                                <strong>Bazaar (high volume):</strong> A hypothetical 2–5% net daily return on 1M starts at 20K–50K per day. If compounded at those rates for 30 days, the ending balance would be about 1.81M–4.32M.
                                <br />
                                <strong>AH (high margin):</strong> A 5M purchase at 30% net margin would yield 1.5M when it sells. If ten such flips each complete in three days, total profit is 15M over 30 days.
                                <br />
                                <strong>Compare:</strong> These examples use different budgets and fill assumptions. Measure profit after costs and holding time on your own trades to see which market is more productive.
                            </CardText>

                            <CardTitle as="h3">How do I learn AH item valuation?</CardTitle>
                            <CardText>
                                1. Study recent sales using the item history for similar stats. Use <Link href="/flipper">AH Flipper</Link> to look for current candidates.
                                <br />
                                2. Join trading Discord servers: Ask experienced traders about reforge/pet tier lists.
                                <br />
                                3. Track meta shifts: New dungeons, balance patches, or mayor perks change demand.
                                <br />
                                4. Start small: Flip cheap items (100k–500k) to learn without risking millions.
                            </CardText>

                            <CardTitle as="h3">Should I flip both Bazaar and AH simultaneously?</CardTitle>
                            <CardText>
                                <strong>Try both if you have 10M+ capital.</strong> Keep reserves for orders and open listings.
                                <br />
                                - Bazaar commodities and Auction House gear can have distinct sources of demand.
                                <br />
                                - Completed Bazaar sales can fund purchases while an Auction House listing is open.
                                <br />
                                <strong>If you have less than 5M:</strong> Start with one market until you have a clear sense of pricing and the time it takes to sell.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — live profit estimates and volume data</li>
                                <li><Link href="/flipper">AH Flipper</Link> — undervalued auction finder</li>
                                <li><Link href="/guides/how-to-flip">How to Flip (step-by-step)</Link></li>
                                <li><Link href="/guides/getting-started-with-flipping">Getting Started with Flipping</Link></li>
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
