import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Best Items to Flip in Hypixel SkyBlock | Bazaar and Auction House",
    "Compare starter Bazaar items, craft flips, and Auction House gear. Choose what to flip based on your budget, the time you can wait, and what you can resell.",
    undefined,
    [],
    "What is the best item to flip in Hypixel SkyBlock?",
    getCanonicalUrl("/guides/best-item-to-flip")
);

export default function BestItemToFlipPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">What's the best item to flip — the short answer</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                No single item stays the best flip. In <Link href="/bazaar">Bazaar Flips</Link>, start with <strong>Volume ⇩</strong> and shortlist three items around 10k+ units/day and 3–8% margin. With more experience, use <strong>Profit/Hour</strong> to find candidates and check for 5–10% margins with stable volume. Treat &lt;1k daily volume or &gt;20% spread as reasons to investigate. Confirm both sides of the order and your margin after tax in game.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">The ideal flip scorecard</CardTitle>
                            <CardText>
                                Use these sample ranges to compare candidates. Size the order around the activity on both sides, the cost per unit, and how long you can wait. A deep queue can slow fills even on an active product.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Mechanics">Bazaar Advanced mode</a>
                            </CardText>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Criterion</th>
                                        <th>Ideal for Beginners</th>
                                        <th>Ideal for Intermediate</th>
                                        <th>Ideal for Advanced</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Daily Volume</strong></td>
                                        <td>20k+ units</td>
                                        <td>5k–15k units</td>
                                        <td>1k–5k units</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Margin %</strong></td>
                                        <td>2–5%</td>
                                        <td>5–12%</td>
                                        <td>15–50%</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Volatility (24h swing)</strong></td>
                                        <td>&lt;3%</td>
                                        <td>&lt;5%</td>
                                        <td>&lt;10%</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Buy wall depth</strong></td>
                                        <td>&gt;20% daily volume</td>
                                        <td>&gt;10% daily volume</td>
                                        <td>&gt;5% daily volume</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Sell wall depth</strong></td>
                                        <td>&gt;20% daily volume</td>
                                        <td>&gt;10% daily volume</td>
                                        <td>&gt;5% daily volume</td>
                                    </tr>
                                    <tr>
                                        <td><strong>Price history</strong></td>
                                        <td>Flat for 30 days</td>
                                        <td>Stable for 14 days</td>
                                        <td>Any trend, understand why</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">Checklist: Is this item worth flipping?</CardTitle>
                            <ol>
                                <li>☐ <strong>Volume check:</strong> At least 3k units/day? If &lt;1k, consider skipping or placing a very small test order.</li>
                                <li>☐ <strong>Spread check:</strong> Use 3–15% as a starting range. Below 2%, there may be little left after tax. Above 20%, check the price history for a spike.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar sales tax</a></li>
                                <li>☐ <strong>Volatility check:</strong> Check <Link href="/topMovers">Top Movers</Link>. Has price moved &gt;10% in 24h? If yes, understand why (event? update? manipulation?).</li>
                                <li>☐ <strong>Wall depth check:</strong> Check both buy and sell orders near your prices. A thin side (&lt;5% daily volume, for example) can move quickly as orders fill.</li>
                                <li>☐ <strong>Trend check:</strong> Open the item&apos;s price history from <Link href="/bazaar">Bazaar Flips</Link>. See whether prices are trending up, down, or flat before committing.</li>
                                <li>☐ <strong>Competition check:</strong> Check how many units are competing at your intended prices in game. Compare the item&apos;s current ranking with your own notes if you checked it previously.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Best items by capital level & playstyle</CardTitle>
                            <CardText>
                                These are candidates grouped by example budgets. The quoted volumes, margins, and fill rates are unverified screening assumptions. Check the item page and the in-game order book before using them to size a trade.
                                Standard profiles unlock the Bazaar at SkyBlock Level 7.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar access and trading</a>
                            </CardText>

                            <CardTitle as="h3">Beginners (under 5M capital)</CardTitle>
                            <ul>
                                <li><strong>Sugar Cane:</strong> Example screening assumptions of 50k+ units/day and a 2–3% margin. Track whether your own small batches fill and resell before trying 15–20 orders in a day.</li>
                                <li><strong>Wheat:</strong> Similar to Sugar Cane. Good alternative if Sugar Cane gets saturated.</li>
                                <li><strong>Bone:</strong> 30k+/day volume, 2–4% margin. Good for diversification.</li>
                                <li><strong>Enchanted Rotten Flesh:</strong> Compare with raw crops if it shows around 15k+ units/day and a 3–5% margin.</li>
                                <li><strong><Link href="/item/ENCHANTED_COBBLESTONE">Enchanted Cobblestone</Link> and <Link href="/item/ENCHANTED_SUGAR_CANE">Enchanted Sugar Cane</Link>:</strong> Compare two materials used for upgrades and recipes.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Cobblestone">Enchanted Cobblestone uses</a> · <a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Sugar_Cane#Usage">Enchanted Sugar Cane uses</a></li>
                            </ul>

                            <CardTitle as="h3">Intermediate (5M–20M capital)</CardTitle>
                            <ul>
                                <li><strong>Revenant Flesh:</strong> A Slayer drop to compare with the 5k–8k units/day and 5–8% margin example. Check its price history for stability.</li>
                                <li><strong>Tarantula Web:</strong> Similar to Revenant. Good diversification pair.</li>
                                <li><strong>Enchanted Books (specific tiers):</strong> 2k–5k/day volume, 5–15% margin. More knowledge required (which enchants are in demand?)</li>
                                <li><strong>Refined Diamond and Enchanted Gold Block:</strong> Compare these materials if you want to test a smaller market around 1k–3k units/day and 8–12% margin.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Gold_Block">Enchanted Gold Block</a></li>
                            </ul>

                            <CardTitle as="h3">Advanced (20M+ capital)</CardTitle>
                            <ul>
                                <li><strong>Meta pets (Ender Dragon, Phoenix):</strong> Check recent Auction House sales of the same rarity and similar level. If your budget is 10–50M per pet, check whether comparable sales fit before bidding. Test what a 20–40% spread would leave after fees, and use a 3–7 day hold and 1–3 sales per week as planning scenarios if recent sales support them.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">Auction House fees</a></li>
                                <li><strong>God-roll armor:</strong> 5M–50M price range, 15–50% margins. Requires reforge/enchant knowledge.</li>
                                <li><strong>Dungeon prep crafts:</strong> Variable margins 20–60%. High risk, high reward.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">How to find undiscovered items with good margins</CardTitle>

                            <CardTitle as="h3">Technique 1: Look beyond the top 50</CardTitle>
                            <CardText>
                                Look beyond the top-ranked items on <Link href="/bazaar">Bazaar Flips</Link>. <strong>Volume ⇩</strong> puts the highest volume first. Scroll down to find other candidates, such as items with 5k–10k units/day showing &gt;5% margin, and check directly for competing orders.
                            </CardText>

                            <CardTitle as="h3">Technique 2: Watch <Link href="/topMovers">Top Movers</Link> for emerging trends</CardTitle>
                            <CardText>
                                Items that jumped 15%+ in 24h might have more runway or be crashing. Understand the catalyst:
                            </CardText>
                            <ul>
                                <li>Mayor change → check which items the perk affects and when it ends</li>
                                <li>New update → check for new uses or sources of supply</li>
                                <li>Price spike with no clear cause → wait and check the history</li>
                            </ul>

                            <CardTitle as="h3">Technique 3: Check craft flips for material arbitrage</CardTitle>
                            <CardText>
                                Use <Link href="/crafts">Craft Flips</Link>. If a recipe shows a 15% estimated margin, work backward to check whether the materials have profitable spreads of their own.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Items to AVOID</CardTitle>

                            <CardTitle as="h3">❌ &lt;1k daily volume</CardTitle>
                            <CardText>
                                Low activity can leave your orders unfilled and your coins tied up. Check how your expected batch compares with actual recent trades.
                            </CardText>

                            <CardTitle as="h3">❌ &gt;20% spread with &lt;2k volume</CardTitle>
                            <CardText>
                                A wide spread on low volume is a reason to check for manipulation or a thin order book. A large order being filled or canceled can move the displayed price.
                            </CardText>

                            <CardTitle as="h3">❌ Items in Top Movers with &gt;30% 24h swing</CardTitle>
                            <CardText>
                                Wait for more trading history if you cannot explain the move. An event or update, such as double XP or a new boss, can change both demand and supply.
                            </CardText>

                            <CardTitle as="h3">❌ Items you don't understand</CardTitle>
                            <CardText>
                                "This Enchanted Book shows 20% margin!" But you don't know if it's valuable or toxic. Skip. Master 3–5 items before expanding.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">FAQ: Item selection</CardTitle>

                            <CardTitle as="h3">Should I flip the highest-margin item or highest-volume item?</CardTitle>
                            <CardText>
                                <strong>Start by sorting for volume.</strong> Check that your expected profit stays positive after tax. With a larger budget, such as 10M, compare the total net profit, fill time, and coins tied up for each candidate.
                            </CardText>

                            <CardTitle as="h3">How do I know if an item's margin is temporary?</CardTitle>
                            <CardText>
                                Check the 30-day buy and sell price history. If the spread was near 2% for 29 days and is suddenly 8%, look for the cause. A spread near 8% for 30 days is a stronger historical signal. Check today&apos;s orders and fees before assuming it will hold.
                            </CardText>

                            <CardTitle as="h3">Can I flip niche items nobody knows about?</CardTitle>
                            <CardText>
                                <strong>Start with busier markets.</strong> Consider niche pet gear or dungeon items once you understand comparable sales and can afford to wait. A 20M budget is an example of room to test a small position, with the right size depending on the item.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Tools to find best items</CardTitle>
                            <ul>
                                <li><strong><Link href="/bazaar">Bazaar Flips</Link></strong> — sort by Volume or Profit/Hour</li>
                                <li><strong><Link href="/crafts">Craft Flips</Link></strong> — find profitable crafts (materials are secondary opportunities)</li>
                                <li><strong><Link href="/topMovers">Top Movers</Link></strong> — spot emerging trends and volatility</li>
                                <li><strong><Link href="/item/ENCHANTED_COBBLESTONE">Example item history</Link></strong> — check 30-day prices for Enchanted Cobblestone</li>
                                <li><strong><Link href="/flipper">AH Flipper</Link></strong> — find undervalued unique items</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Related guides</CardTitle>
                            <ul>
                                <li><Link href="/guides/best-item-to-flip-right-now">Find a flip in the current market</Link></li>
                                <li><Link href="/guides/how-to-find-best-items-to-flip">How to Find Best Items</Link> — deep dive on item analysis</li>
                                <li><Link href="/guides/largest-bazaar-margins">Largest Bazaar Margins</Link> — high-margin opportunities</li>
                                <li><Link href="/guides/getting-started-with-flipping">Getting Started</Link></li>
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
