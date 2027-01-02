import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Best Starter Items Under 10M | Hypixel SkyBlock 2027",
    "Compare Bazaar starter items, calculate an after-tax flip, and plan how to increase order size with under 10M coins.",
    undefined,
    [],
    "Best Starter Items Under 10M Coins",
    getCanonicalUrl('/guides/starter-items-under-10m')
);

export default function StarterItemsUnder10MPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Best Starter Items Under 10M Coins</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                When flipping with under 10M coins, start with small orders on items that trade on both sides. A lower spread can work well if you can fill and sell the order promptly. The Bazaar opens at SkyBlock Level 7 and applies a 1.25% base tax to sale proceeds. The Bazaar Flipper upgrade can lower it to 1%. <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar mechanics</a>
                            </CardText>

                            <CardTitle as="h2" className="mt-4">The Core Principle: Volume &gt; Margin</CardTitle>
                            <CardText>
                                As a beginner, your advantage is that you can test small orders. Use the after-tax spread and actual fill times to estimate what you can earn:
                            </CardText>
                            <ul>
                                <li><strong>Net profit = units sold × (sell offer price × 0.9875 − buy order price)</strong> at the base fee.</li>
                                <li>Divide your realized profit by elapsed hours if you want to measure return over the time your coins were tied up. Market-wide volume includes other traders’ sales.</li>
                                <li><strong>Low-volume high-margin trap:</strong> At 200 coins net per unit, even filling all 10 units traded per day would only yield 2,000 coins.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Capital Allocation by Level</CardTitle>

                            <CardTitle as="h3">Level 1: 0-2M Capital (Your First 50 Flips)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Complete a small buy order and sell offer, then compare the after-tax profit and fill time across products.
                            </CardText>
                            <CardText>
                                The table shows December 20, 2026 best bid and ask prices from Hypixel. The net spread assumes both orders fill at these prices.
                                The volume shown is the smaller of the two weekly market totals. Check the current order book before placing a trade.{" "}
                                <a href="https://api.hypixel.net/v2/skyblock/bazaar">Hypixel Bazaar data</a>
                            </CardText>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Buy order price</th>
                                        <th>Sell offer price</th>
                                        <th>Net per unit at 1.25% tax</th>
                                        <th>Units with 400k</th>
                                        <th>Weekly volume (lower side)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><Link href="/item/ENCHANTED_SUGAR_CANE">Enchanted Sugar Cane</Link></td>
                                        <td>50,674.2</td>
                                        <td>52,449.6</td>
                                        <td>1,119.8</td>
                                        <td>7</td>
                                        <td>492,043</td>
                                    </tr>
                                    <tr>
                                        <td><Link href="/item/ENCHANTED_ROTTEN_FLESH">Enchanted Rotten Flesh</Link></td>
                                        <td>499.0</td>
                                        <td>679.1</td>
                                        <td>171.6</td>
                                        <td>801</td>
                                        <td>5,990,353</td>
                                    </tr>
                                    <tr>
                                        <td><Link href="/item/ENCHANTED_COCOA">Enchanted Cocoa Beans</Link></td>
                                        <td>150.3</td>
                                        <td>223.5</td>
                                        <td>70.4</td>
                                        <td>2,661</td>
                                        <td>3,521,158</td>
                                    </tr>
                                    <tr>
                                        <td><Link href="/item/ENCHANTED_RAW_FISH">Enchanted Raw Cod</Link></td>
                                        <td>892.8</td>
                                        <td>1,016.9</td>
                                        <td>111.4</td>
                                        <td>448</td>
                                        <td>6,753,385</td>
                                    </tr>
                                    <tr>
                                        <td><Link href="/item/ENCHANTED_SLIME_BALL">Enchanted Slimeball</Link></td>
                                        <td>1,039.1</td>
                                        <td>1,166.2</td>
                                        <td>112.5</td>
                                        <td>384</td>
                                        <td>8,781,194</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h3">Level 2: 2-5M Capital (Weeks 3-4)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Expand to 3–4 items as you confirm the time each takes to sell. Test small craft flips before increasing your order size.
                            </CardText>
                            <ul>
                                <li><strong>Add these items:</strong> Revenant Flesh, Tarantula Silk, Enchanted Ender Pearl and Hemoglass. Compare the current after-tax spread and order sizes.</li>
                                <li><strong>Start small craft-flips:</strong> Compare crafting or combining books such as Sharpness IV with the current Bazaar resale price. For a test budget, consider 100–200k if a single craft fits.</li>
                                <li><strong>Example split for the coins you choose to spend:</strong> 50% core items (Sugar Cane, Rotten Flesh), 30% secondary items (Slimeball, Hemoglass), 20% craft flips</li>
                            </ul>

                            <CardTitle as="h3">Level 3: 5-10M Capital (Weeks 4-8)</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Increase order sizes where smaller batches sold. If you want to try the Auction House, start with 1–3 items and account for fees.
                            </CardText>
                            <ul>
                                <li><strong>Keep Bazaar core:</strong> an example allocation is 40% of your trading budget in Sugar Cane and Rotten Flesh, if both continue to fill</li>
                                <li><strong>Add mid-tier items:</strong> Tarantula Silk, Revenant Flesh and shards. Compare the bid and ask for each product before buying.</li>
                                <li><strong>AH experimentation (max 10% capital):</strong> Test one item with a 500k budget only if you can find comparable recent sales. Protection and Sharpness books sold through the Bazaar belong in your Bazaar comparison. <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Market rules</a></li>
                                <li><strong>Craft scaling:</strong> Find 1–2 recurring crafts. Compare the full cost of ingredients with actual sales before scaling. Check whether each finished item can be traded.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Beginner Items to Compare by Tier</CardTitle>

                            <CardTitle as="h3">Tier S: First items to check</CardTitle>
                            <ul>
                                <li><strong><Link href="/item/ENCHANTED_SUGAR_CANE">Enchanted Sugar Cane</Link>:</strong> Higher unit price. Work out how many units your batch budget can buy.</li>
                                <li><strong><Link href="/item/ENCHANTED_WHEAT">Enchanted Wheat</Link>:</strong> A lower unit-cost crop to compare if Sugar Cane orders stall. <Link href="/item/ENCHANTED_CARROT">Enchanted Carrot</Link> and <Link href="/item/ENCHANTED_POTATO">Enchanted Potato</Link> also traded on both sides in the snapshot.</li>
                                <li><strong><Link href="/item/ENCHANTED_ROTTEN_FLESH">Enchanted Rotten Flesh</Link>:</strong> Compare your sale price after fees with what an instant sale would return.</li>
                                <li><strong><Link href="/item/ENCHANTED_SLIME_BALL">Enchanted Slimeball</Link>:</strong> Try a small batch and check the queue before increasing the quantity.</li>
                            </ul>

                            <CardTitle as="h3">Tier A: More items to compare (Weeks 2–3+)</CardTitle>
                            <ul>
                                <li><strong><Link href="/item/ENCHANTED_RAW_FISH">Enchanted Raw Cod</Link>:</strong> Compare order volumes on both sides.</li>
                                <li><strong><Link href="/item/ENCHANTED_COCOA">Enchanted Cocoa Beans</Link>:</strong> Low unit prices let you try a small order.</li>
                                <li><strong><Link href="/item/ENCHANTED_RABBIT">Enchanted Raw Rabbit</Link>:</strong> Compare fill times on both sides with one of your usual products.</li>
                                <li><strong><Link href="/item/ENCHANTED_BAKED_POTATO">Enchanted Baked Potato</Link>:</strong> Check unit cost and volume against Enchanted Potato.</li>
                            </ul>

                            <CardTitle as="h3">Tier B: Check prices and fill times (Weeks 3+)</CardTitle>
                            <ul>
                                <li><strong><Link href="/item/REVENANT_FLESH">Revenant Flesh</Link>:</strong> Cheap per unit in the December snapshot. Check whether the spread still covers tax.</li>
                                <li><strong><Link href="/item/TARANTULA_SILK">Tarantula Silk</Link>:</strong> Compare current prices for the craft and finished item before placing a large order.</li>
                                <li><strong><Link href="/item/HEMOGLASS">Hemoglass</Link>:</strong> Check the cost of the full order before buying.</li>
                                <li><strong><Link href="/item/FINE_RUBY_GEM">Fine Ruby Gemstone</Link>:</strong> Compare prices across different gemstone grades.</li>
                            </ul>

                            <CardTitle as="h3">Tier C: Specialized (Weeks 4+, use 10-20% of capital only)</CardTitle>
                            <ul>
                                <li><strong><Link href="/item/ENCHANTED_ENDER_PEARL">Enchanted Ender Pearl</Link>:</strong> Check depth on both sides. A 300k trial budget is an example.</li>
                                <li><strong><Link href="/item/SHARD_DRACONIC">Shard drops (Shard Draconic, etc)</Link>:</strong> Check order depth and recent volume for each shard.</li>
                                <li><strong><Link href="/item/ENCHANTED_MITHRIL">Enchanted Mithril</Link>:</strong> Compare the after-tax spread with lower-priced materials.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">First Flip Walkthrough with 1M Coins</CardTitle>
                            <CardText>
                                <strong>Capital:</strong> 1M coins
                            </CardText>
                            <CardText>
                                <strong>Day 1 (First Flip):</strong> The prices and fill times below are hypothetical.
                            </CardText>
                            <ol>
                                <li>Go to <Link href="/bazaar">Bazaar</Link> page, search "Enchanted Rotten Flesh"</li>
                                <li>Suppose your buy order is 488 coins per unit and your sell offer is 661. The gross spread is 173 coins per unit.</li>
                                <li>With a 400k budget, buy up to 819 units at 488 each for 399,672 coins.</li>
                                <li>Once the buy order fills, place a sell offer for 819 units at 661. Check the live instant-sell price if you need to exit early.</li>
                                <li>If both orders fill, the sale returns 541,359 coins before tax. The 1.25% sale fee is about 6,767 coins. Net profit is about 134,920 coins and total capital is about 1.135M.</li>
                                <li>If the trade takes 15 minutes in this example, record that time alongside the result. Check actual fill time before placing another order.</li>
                            </ol>

                            <CardText>
                                <strong>Days 1–3:</strong> Check the current spread and queue before repeating the trade. Four completed batches
                                under the same hypothetical prices would bring 1M coins to about 1.54M. A 450k order is one option if smaller
                                orders fill consistently and you can still afford to wait.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Example Capital Allocation</CardTitle>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Capital Level</th>
                                        <th>Item 1 (Rotten Flesh)</th>
                                        <th>Item 2 (Sugar Cane)</th>
                                        <th>Item 3 (Slimeball)</th>
                                        <th>Item 4 (Cocoa Beans)</th>
                                        <th>Reserve (10%)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>1-2M</td>
                                        <td>50% (500-1M)</td>
                                        <td>30% (300-600k)</td>
                                        <td>10% (100-200k)</td>
                                        <td>—</td>
                                        <td>10%</td>
                                    </tr>
                                    <tr>
                                        <td>2-5M</td>
                                        <td>40% (800k-2M)</td>
                                        <td>30% (600k-1.5M)</td>
                                        <td>15% (300-750k)</td>
                                        <td>5% (100-250k)</td>
                                        <td>10%</td>
                                    </tr>
                                    <tr>
                                        <td>5-10M</td>
                                        <td>30% (1.5M-3M)</td>
                                        <td>25% (1.25M-2.5M)</td>
                                        <td>20% (1M-2M)</td>
                                        <td>15% (750k-1.5M)</td>
                                        <td>10%</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">Example 50-Day Scaling Roadmap</CardTitle>
                            <CardText>The day ranges are a practice schedule, and the coin ranges are example budgets for sizing up as your orders fill.</CardText>
                            <ul>
                                <li><strong>Days 1–7 (1M–2.5M):</strong> Test Rotten Flesh or Sugar Cane in small batches. Record how long both orders take to fill.</li>
                                <li><strong>Days 8–14 (2.5M–4M):</strong> Try Slimeball with a small share of your trading budget, such as 10%.</li>
                                <li><strong>Days 15–21 (4M–6M):</strong> Add Cocoa Beans (5% capital). Introduce one craft-flip test (200k capital max).</li>
                                <li><strong>Days 22–30 (6M–8M):</strong> Scale craft flips if working. Keep tracking how your Bazaar items fill.</li>
                                <li><strong>Days 31–40 (8M–10M):</strong> Consider one Auction House item with comparable sales and test with up to 500k of your trading budget.</li>
                                <li><strong>Days 41–50 (10M+):</strong> Document which items worked best. Review larger flips when you have repeatable sales and can afford to keep coins tied up.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Illustrative Profit & Turnaround Table</CardTitle>
                            <CardText>Each example assumes the filled units sell at the stated price. Turnaround and repeat counts are scenario inputs.</CardText>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Item (buy → sell price)</th>
                                        <th>Gross Spread/Unit</th>
                                        <th>Units with 400k</th>
                                        <th>Gross Profit/Flip</th>
                                        <th>After Fee (1.25%)</th>
                                        <th>Hold Time</th>
                                        <th>Flips/Day</th>
                                        <th>Daily Profit (1 item)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Enchanted Rotten Flesh (488 → 661)</td>
                                        <td>173</td>
                                        <td>819</td>
                                        <td>141,687</td>
                                        <td>134,920</td>
                                        <td>15 min</td>
                                        <td>4</td>
                                        <td>539,680</td>
                                    </tr>
                                    <tr>
                                        <td>Enchanted Sugar Cane (50,674.2 → 52,449.6)</td>
                                        <td>1,775.4</td>
                                        <td>7</td>
                                        <td>12,428</td>
                                        <td>7,838</td>
                                        <td>30 min</td>
                                        <td>2</td>
                                        <td>15,677</td>
                                    </tr>
                                    <tr>
                                        <td>Slimeball (949 → 1,072)</td>
                                        <td>123</td>
                                        <td>421</td>
                                        <td>51,783</td>
                                        <td>46,142</td>
                                        <td>20 min</td>
                                        <td>3</td>
                                        <td>138,425</td>
                                    </tr>
                                    <tr>
                                        <td>Enchanted Rotten Flesh (partial fill at 488 → 661)</td>
                                        <td>173</td>
                                        <td>400 filled</td>
                                        <td>69,200</td>
                                        <td>65,895</td>
                                        <td>15 min</td>
                                        <td>4</td>
                                        <td>263,580</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">Common Beginner Mistakes (Avoid These!)</CardTitle>

                            <CardTitle as="h3">❌ Chasing high margins on low-volume items</CardTitle>
                            <CardText>
                                Compare expected net proceeds using the quantity your order could fill. A smaller percentage on an item you can actually sell may produce more coins.
                            </CardText>

                            <CardTitle as="h3">❌ Tying up all your capital</CardTitle>
                            <CardText>
                                Keep enough coins available for gear, fees and new trades while open orders fill. Increase only the batches you have managed to resell.
                            </CardText>

                            <CardTitle as="h3">❌ Instant buying/selling instead of orders</CardTitle>
                            <CardText>
                                An instant purchase at 800 followed by an instant sale at 650 returns about 642 after base tax, a loss of about 158. A buy order at 600 and a sell offer at 800 would clear 190 coins after fee if both fill. An instant sale can still make sense if you can accept what it returns.
                            </CardText>

                            <CardTitle as="h3">❌ Not tracking coins/hour</CardTitle>
                            <CardText>
                                If two consecutive trades earned 200k after fees over five hours, their combined profit was 40k per elapsed hour. Compare each trade’s own proceeds and fill time. <code>/cofl bz history</code> shows tracked Bazaar profits. <Link href="/guides/skyblock-flip-tracker">Flip tracking</Link>
                            </CardText>

                            <CardTitle as="h3">❌ Jumping to Auction House too early</CardTitle>
                            <CardText>
                                "I want 50% margins!" AH is different beast: slower fills, manipulation risk, reforge/enchant knowledge needed. Try it once you can price a specific item with comparable sales and afford the listing costs.
                            </CardText>

                            <CardTitle as="h3">❌ Holding one item too long</CardTitle>
                            <CardText>
                                If inventory remains unsold, check competing offers and compare the net proceeds of repricing or instant-selling. Count the cost of the inventory you still own before committing more coins.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">FAQ: Beginner Flipping Questions</CardTitle>

                            <CardTitle as="h3">Q: Why does my order not fill even though the price shows available?</CardTitle>
                            <CardText>
                                An order fills when another player trades against it. Check the quantity and prices ahead of you, and recalculate your after-tax spread before raising a bid or lowering an offer.
                            </CardText>

                            <CardTitle as="h3">Q: Is Rotten Flesh always a good flip or will it get oversaturated?</CardTitle>
                            <CardText>
                                Enchanted Rotten Flesh traded actively on both sides in the December 20 snapshot. Before reselling, check the current spread and how many units are ahead of your sell offer.
                            </CardText>

                            <CardTitle as="h3">Q: How do I know if an item's margin is from manipulation vs real demand?</CardTitle>
                            <CardText>
                                Check the price chart, volume on both sides and how much you can sell at the shown prices. A wide gap on thin trading can be hard to realize. See the <Link href="/guides/largest-bazaar-margins">Bazaar margins guide</Link> and inspect the item chart.
                            </CardText>

                            <CardTitle as="h3">Q: Should I sell to a buy order or wait for my sell order to fill?</CardTitle>
                            <CardText>
                                A sell offer can get a higher price if you can wait for it to fill. Selling to a buy order returns coins immediately when that
                                order has enough volume. Compare the after-tax proceeds for both options before deciding.
                            </CardText>

                            <CardTitle as="h3">Q: What happens if I place a buy order too low and it never fills?</CardTitle>
                            <CardText>
                                Your capital sits tied up. Check the order queue. You can cancel the unfilled part, or raise your bid if the expected after-tax spread still makes the trade worthwhile.
                            </CardText>

                            <CardTitle as="h3">Q: When should I start tracking Bazaar profit?</CardTitle>
                            <CardText>
                                Start on day one. Record your purchase cost, net sale proceeds and fill time, or use <code>/cofl bz history</code> to review completed trades the SkyCofl mod tracked.
                            </CardText>

                            <CardTitle as="h3">Q: Can I start with just one item or should I diversify?</CardTitle>
                            <CardText>
                                Start with one such as Rotten Flesh. Once you understand how it fills, test Sugar Cane or Slimeball as a second product. Use your actual results to decide how much to commit.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related Guides</CardTitle>
                            <ul>
                                <li><Link href="/guides/best-item-to-flip">What's the Best Item to Flip?</Link> — Item selection criteria</li>
                                <li><Link href="/guides/how-to-flip">How to Flip Items</Link> — Step-by-step Bazaar mechanics</li>
                                <li><Link href="/guides/how-to-start-flipping-with-no-money">How to Start with No Money</Link> — Bootstrap from 0 coins</li>
                                <li><Link href="/guides/tracking-profits-automatically">Track Profits Automatically</Link> — tracking workflows</li>
                                <li><Link href="/guides/avoid-taxes-and-losses">Minimize Taxes & Losses</Link> — Fee optimization</li>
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
