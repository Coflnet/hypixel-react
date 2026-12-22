import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "How to Make a Lot of Money with Flipping | Hypixel SkyBlock",
    "Scale Bazaar, craft and Auction House flips with tested order sizes, after-fee returns and a plan for reinvestment.",
    undefined,
    [],
    "How to Make a Lot of Money with Flipping",
    getCanonicalUrl("/guides/making-a-lot-of-money-with-flipping")
);

export default function MakingMoneyWithFlippingPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to make a lot of money with flipping</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                To work from 10M toward 100M, try several Bazaar, craft and Auction House flips. Compare prices around mayor events, track
                                completed trades and reinvest only what your next orders can use. The example timelines assume the stated net return compounds every day.
                                Getting from 10M to 100M in one week would require about 39% net daily growth.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">The scaling pyramid: 10M → 50M → 100M</CardTitle>
                            <CardText>
                                Increase an order after a smaller batch sells. Time the entire trade from buy order to claimed sale, and track coins
                                that are still tied up in stock. The first units at a quoted price may sell faster than the rest.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">Stage-based scaling</CardTitle>

                            <CardTitle as="h3">Stage 1: 0–5M</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Build an initial balance and learn to size small flips. Target modest daily ROI focused on consistency.
                            </CardText>
                            <ul>
                                <li><strong>Illustrative net daily return:</strong> 5–10%</li>
                                <li><strong>Time to next level:</strong> A player starting near 5M might reach it in 2–3 days with flips and income from other methods. At zero, start by gathering items to sell.</li>
                                <li><strong>Strategy focus:</strong> NPC, minions, farming and instant craft flips</li>
                                <li><strong>Typical allocation:</strong> Bazaar-heavy small stacks, fast crafts and farming income. Keep risk minimal.</li>
                            </ul>

                            <CardTitle as="h3">Stage 2: 5M–100M</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Rapid growth using higher-frequency Bazaar and craft flips while introducing AH opportunistically.
                            </CardText>
                            <ul>
                                <li><strong>Illustrative net daily return:</strong> 12–18%</li>
                                <li><strong>Time to next level:</strong> At 12–18% per day, 5M reaches 100M in 19–27 days. Starting at 50M, a 12% return takes 7 days.</li>
                                <li><strong>Strategy focus:</strong> Bazaar + Crafts + AH (minor)</li>
                                <li><strong>Coin allocation example:</strong>
                                    <ul>
                                        <li>Bazaar ~60% (diversified across many items)</li>
                                        <li>Crafts ~25% (active recipes, fast turnover)</li>
                                        <li>AH ~10% (opportunity plays)</li>
                                        <li>Reserve/Event ~5%</li>
                                    </ul>
                                </li>
                                <li><strong>Workflow highlights:</strong> Use <Link href="/topMovers">Top Movers</Link> and the <Link href="/mayor">mayor schedule</Link> to investigate price changes. Keep orders active where you can verify demand and decide how much to reinvest.</li>
                            </ul>

                            <CardTitle as="h3">Stage 3: 100M–1B</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Try higher-margin, lower-frequency trades. The Auction House can become a larger part of your portfolio once you know how to verify comparable sales.
                            </CardText>
                            <ul>
                                <li><strong>Illustrative net daily return:</strong> 8–15%</li>
                                <li><strong>Time to next level:</strong> At 8–15% per day, 100M reaches 1B in 17–30 days.</li>
                                <li><strong>Strategy focus:</strong> AH primary, Bazaar maintenance</li>
                                <li><strong>Coin allocation example:</strong> More balance toward AH and high-margin crafts; Bazaar becomes maintenance.</li>
                            </ul>

                            <CardTitle as="h3">Stage 4: &gt;1B</CardTitle>
                            <CardText>
                                <strong>Goal:</strong> Preserve working capital and look for trades with enough confirmed sales to justify a larger position.
                            </CardText>
                            <ul>
                                <li><strong>Illustrative net daily return:</strong> 5–10%</li>
                                <li><strong>Time horizon:</strong> Indefinite — focus on long-term stability</li>
                                <li><strong>Strategy focus:</strong> High-margin plays only, limit risk; mayor-cycle based investing selectively</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Advanced strategies for larger trading budgets</CardTitle>

                            <CardTitle as="h3">1. Trade around mayor events</CardTitle>
                            <CardText>
                                <strong>Strategy:</strong> An example event reserve is 5–10M. If a batch costing 10M yields a 10–30% net return, that is 1–3M in profit. Use price and volume history to decide if that spread is plausible.
                            </CardText>
                            <ul>
                                <li><strong>New balance patch:</strong> Compare announced recipe changes with current material prices. A change can make one ingredient more valuable and leave another with less demand.</li>
                                <li><strong>Double XP events:</strong> Watch items used by players training the affected skill. Try a short 2–3 day holding window if the event length and sale volume support it.</li>
                                <li><strong>New boss releases:</strong> Check the first 1–2 weeks for changes in supply and completed sales. Treat a 20–40% spread as a scenario to test after fees and sell-through.</li>
                            </ul>

                            <CardTitle as="h3">2. Master craft flipping</CardTitle>
                            <CardText>
                                Compare profit after ingredients and fees with the time it takes to acquire materials, craft and sell the output.
                            </CardText>
                            <ul>
                                <li><strong>High-volume recipes:</strong> Test what a 5–20% spread leaves after fees.
                                    <ul>
                                        <li>Compacting: easy to do many of with a <Link href="/item/PERSONAL_COMPACTOR_4000">Personal Compactor</Link>.</li>
                                        <li>In-demand items: Search for high-volume items with multiple crafting steps and price each step independently.</li>
                                    </ul>
                                </li>
                                <li><strong>Higher-margin recipes:</strong> Check whether a 20–50% displayed spread has enough completed sales to support it.
                                    <ul>
                                        <li>Bits items: Compare selling a <a href="https://hypixelskyblock.minecraft.wiki/w/Jumbo_Backpack_Upgrade">Jumbo Backpack Upgrade</a> with selling other items for the same 4,000 Bits. If crafting the backpack instead, include the Greater Backpack in your cost.</li>
                                        <li>Dungeon prep crafts: Test endgame items with an apparent 30–60% spread against the full ingredient cost and recent comparable sales.</li>
                                        <li>Pet food crafts: An example goal is 100k–500k profit on crafts with a 15–30% spread. Check actual sale prices, ingredient costs and order depth first.</li>
                                    </ul>
                                </li>
                                <li><strong>Tracking:</strong> Use <Link href="/crafts">Craft Flips</Link> to monitor recipe profitability. If you use an 8% margin floor, calculate it after fees and compare the result with how long the craft takes to sell.</li>
                            </ul>

                            <CardText>
                                At Diamond Collection III, compare the two{' '}
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Diamond#Crafting">Enchanted Diamond recipes</a>.
                                Suppose Diamonds cost 8 coins each and Blocks of Diamond cost 70 each.
                            </CardText>
                            <ul>
                                <li>160 Diamonds produce one Enchanted Diamond at a cost of 1,280 coins.</li>
                                <li>160 Blocks of Diamond produce nine at a total cost of 11,200 coins, or about 1,244.44 per finished item.</li>
                                <li>At a sale price of 1,280 each and the base Bazaar tax of 1.25%, the first recipe loses 16 coins. The second earns 176 across nine sales.</li>
                            </ul>
                            <CardText>
                                The second recipe needs more coins upfront. If you already own the ingredients, compare with what selling them directly would earn.
                            </CardText>

                            <CardTitle as="h3">3. Auction House flipping with a larger budget</CardTitle>
                            <CardText>
                                At 50M and above, you can compare some higher-priced niches. A 30–100% asking-price spread still needs confirmed sales and a check of listing fees and relists.
                            </CardText>
                            <ul>
                                <li><strong>Pets:</strong> Compare Dragon, Phoenix and Griffin listings by exact pet, rarity, level and held item. A 20M–100M search budget or apparent 20–40% spread can cover only some variants.</li>
                                <li><strong>Hyperions:</strong> Compare completed sales of Hyperions with the same scrolls, enchants, stars and other upgrades. Price the upgrades separately if you are adding them yourself.</li>
                                <li><strong>Dungeon equipment:</strong> Use a 1M–10M sample budget to check new or rebalanced equipment. Compare any 20–60% apparent spreads in the first two weeks with completed sales and fees.</li>
                                <li><strong>Tip:</strong> Use <Link href="/flipper">AH Flipper</Link> to find undervalued items.</li>
                            </ul>

                            <CardTitle as="h3">4. Profit reinvestment discipline</CardTitle>
                            <CardText>
                                <strong>Example plan:</strong> Reinvest your available realized profit until 50M, then keep 20–30% of new profits liquid. Set aside enough for fees and your next purchase at every stage.
                                <br />
                                <strong>Why:</strong> A fixed percentage compounds in a model. Larger orders can take longer and earn less per unit when they use up the best-priced buyers.
                                <br />
                                <strong>Example reserve once 50M+:</strong> Set aside 10M for unexpected costs and 5–10M for opportunities if you can still fund the trades you want.
                            </CardText>

                            <CardTitle as="h3">5. Compare paid and free tools</CardTitle>
                            <CardText>
                                <strong><Link href="/premiumBazaar">Premium Bazaar Flips</Link></strong> shows flips based on live order-book demand. See the <Link href="/premium">plan comparison</Link> for notifications, tracking and pricing.
                                <br />
                                <strong>Cost:</strong> Premium subscription (varies)
                                <br />
                                <strong>ROI:</strong> Compare the extra coins you earn with the subscription and with what the same cash budget could buy in Booster Cookies. For example, 100M of extra profit would be ten times a 10M cookie payout at the same cost.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Common scaling mistakes</CardTitle>

                            <CardTitle as="h3">Mistake: Committing coins without checking the next sale</CardTitle>
                            <CardText>
                                Suppose you have 20M, with 10M in Bazaar trades, 3M in unsold stock and 7M liquid. Review the stock and keep the reserve you
                                need before committing more. For example, a 15–20% reserve on 20M is 3M–4M. The right figure depends on your upcoming expenses.
                            </CardText>
                            <CardText>
                                Suppose 100 units cost 1,000 each and sell for 1,100 each. At the base <Link href="/guides/avoid-taxes-and-losses">Bazaar tax</Link>,
                                you receive 108,625 and make 8,625. If you bought 200 units but the second 100 can only sell for 900 each, the second sale pays
                                88,875 after tax. Total proceeds of 197,500 leave a 2,500 loss. You need at least 925.32 coins per unit on the second sale
                                to break even. Round the target up to a price the Bazaar accepts.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Timeline and expectations</CardTitle>

                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Coin Level</th>
                                        <th>Example Net Daily Return</th>
                                        <th>Example Time to Next Level</th>
                                        <th>Strategy Focus</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>0–5M</td>
                                        <td>5–10%</td>
                                        <td>2–3 days when already close to 5M</td>
                                        <td>NPC, minions, farming and instant craft flips</td>
                                    </tr>
                                    <tr>
                                        <td>5M–100M</td>
                                        <td>12–18%</td>
                                        <td>19–27 days from 5M, or 7 days from 50M at 12%</td>
                                        <td>Bazaar + Crafts + AH (minor)</td>
                                    </tr>
                                    <tr>
                                        <td>100M-1B</td>
                                        <td>8–15%</td>
                                        <td>17–30 days from 100M</td>
                                        <td>AH primary, Bazaar</td>
                                    </tr>
                                    <tr>
                                        <td>&gt;1B</td>
                                        <td>5–10%</td>
                                        <td>Indefinite (focus on stability)</td>
                                        <td>High-margin plays only, limit risk mayor cycle based investing</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">FAQ: Scaling to 100M+</CardTitle>

                            <CardTitle as="h3">How long does it take to reach 100M from 1M?</CardTitle>
                            <CardText>
                                At a hypothetical 20% net return each day, with all profit reinvested, 1M would cross 100M on day 26. Doing it in a week would
                                take about 93% net growth per day. Use your own realized results to estimate a timeline. Premium tiers provide different
                                tools and delivery speeds, and the same trade can fill differently for different players. To compare with a larger trader,
                                100M profit in one day on 1B of deployed coins would be a 10% return for that day.
                            </CardText>

                            <CardTitle as="h3">At what balance should I stop Bazaar flipping?</CardTitle>
                            <CardText>
                                Check whether Bazaar order slots, stock or buyers limit the extra coins you can deploy. The <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Auctions_Limit">Auction House has active listing limits</a> too. If you consider rare items, check completed sales and how long each listing takes to sell.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — find high-volume items</li>
                                <li><Link href="/crafts">Craft Flips</Link> — find profitable recipes</li>
                                <li><Link href="/flipper">AH Flipper</Link> — find undervalued items</li>
                                <li><Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link></li>
                                <li><Link href="/guides/tracking-profits-automatically">Track Profits Automatically</Link></li>
                                <li><Link href="/guides/bazaar-vs-auction-house">Bazaar vs Auction House</Link></li>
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
