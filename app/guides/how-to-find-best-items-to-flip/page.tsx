import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "How to Find the Best Items to Flip | Hypixel SkyBlock Bazaar",
    "Learn to compare Bazaar spread, net profit, and trade volume. Work out your break-even price and size an order you can resell.",
    undefined,
    [],
    "How to find the best items to flip",
    getCanonicalUrl("/guides/how-to-find-best-items-to-flip")
);

export default function HowToFindBestItemsToFlipPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to find best items — the short answer</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Start with <Link href="/bazaar">Bazaar Flips</Link> sorted by <strong>Volume ⇩</strong>. For your first 100 flips, try using 10k+ units/day and 3–8% spread as starting screens. Check both sides in game and investigate thin order books or price changes of 10% or more in 24 hours.
                            </CardText>

                            <CardTitle as="h2" className="mt-3">The three types of good flips</CardTitle>
                            <CardText>
                                These profiles give examples of what to compare. The item volumes, margins, and flip frequencies are unverified scenarios. Use the current order book, actual trades, and comparable Auction House sales to see which profile fits today.
                            </CardText>

                            <CardTitle as="h3">1. High-volume, low-margin flips</CardTitle>
                            <CardText>
                                <strong>Profile:</strong> 20k+ units/day, 2–5% margin
                                <br />
                                <strong>Examples:</strong> Enchanted Sugar Cane, Wheat, Bone, Cocoa Beans
                            </CardText>
                            <ul>
                                <li><strong>Why:</strong> More trades can help small orders fill. Big queues and sudden price changes can still slow fills or erase a tight margin.</li>
                                <li><strong>Best for:</strong> Beginners, capital compounding (need high frequency)</li>
                                <li><strong>Flip frequency scenario:</strong> 10–20 per day per item, if your fill history supports it.</li>
                                <li><strong>Risk:</strong> Even a busy product can sell for less than you paid after prices move and tax is deducted.</li>
                            </ul>

                            <CardTitle as="h3">2. Medium-volume, medium-margin flips (balanced)</CardTitle>
                            <CardText>
                                <strong>Profile:</strong> 5k–15k units/day, 5–12% margin
                                <br />
                                <strong>Examples:</strong> Revenant Flesh, Tarantula Web, Enchanted Book combos
                            </CardText>
                            <ul>
                                <li><strong>Why:</strong> A wider margin gives some room for price changes if there are enough actual trades to fill your order. Check the queue before assuming competition is lower.</li>
                                <li><strong>Best for:</strong> Intermediate flippers with 5M+ capital</li>
                                <li><strong>Flip frequency scenario:</strong> 3–8 per day per item.</li>
                                <li><strong>Risk:</strong> Recalculate your margin for a 5–10% price move and see whether the risk fits your budget.</li>
                            </ul>

                            <CardTitle as="h3">3. Low-volume, high-margin flips</CardTitle>
                            <CardText>
                                <strong>Profile:</strong> &lt;2k units/day, 15–50% margin
                                <br />
                                <strong>Examples:</strong> Meta pets, rare enchanted gear, niche Craft recipes
                            </CardText>
                            <ul>
                                <li><strong>Why:</strong> A unique item can have a wide spread between realistic sale price and entry cost. A win only covers five to ten losses if it earns at least as much as those losses cost together.</li>
                                <li><strong>Best for:</strong> Advanced flippers, Auction House specialists</li>
                                <li><strong>Flip frequency scenario:</strong> 1–2 per week per item.</li>
                                <li><strong>Risk:</strong> Model what a 20–50% drop would do if demand falls before your item sells.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">How to read Bazaar Flips page (metrics explained)</CardTitle>

                            <CardTitle as="h3">Volume (units/day)</CardTitle>
                            <CardText>
                                <strong>Definition:</strong> The number of units traded per day. In Bazaar Advanced mode, use the seven-day instant-sell and instant-buy totals to estimate activity on each side per day. Instant sells fill buy orders, and instant buys fill sell offers.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Mechanics">Bazaar trading statistics</a>
                                <br />
                                <strong>Example volume screens:</strong>
                                <br />
                                10k+ units/day = start here when learning
                                <br />
                                5k–10k = check both sides at your planned size
                                <br />
                                2k–5k = use smaller test batches
                                <br />
                                &lt;2k = leave more time to exit and check the best available buy orders
                                <br />
                                <strong>Rule of thumb:</strong> Skip items below 1k units/day while learning. The volume ranges are guides for choosing candidates.
                            </CardText>

                            <CardTitle as="h3">Spread (buy/sell difference)</CardTitle>
                            <CardText>
                                <strong>Definition:</strong> Gap between highest buy order and lowest sell offer.
                                <br />
                                <strong>Example:</strong> Buy wall @ 1,000 coins, Sell wall @ 1,100 coins = 100 coin spread = 10% spread.
                                <br />
                                <strong>Example spread screens:</strong>
                                <br />
                                &lt;3% spread = little room for tax and undercutting
                                <br />
                                3–8% spread = useful for a beginner shortlist. Work out net margin after fees at your actual prices.
                                <br />
                                8–15% spread = look for candidates and check for recent market shifts
                                <br />
                                &gt;15% spread = red flag (potential manipulation, low volume)
                                <br />
                                <strong>Rule of thumb:</strong> Try 5–10% as a starting screen. Below 2%, calculate the smaller after-tax margin. Above 15%, check for a price spike or a thin order book.
                            </CardText>

                            <CardTitle as="h3">Margin % (buy order to sell offer)</CardTitle>
                            <CardText>
                                <strong>Definition:</strong> Net margin = (sell offer price × (1 − tax rate) − buy order price) ÷ buy order price × 100. Use the prices you intend to post. The usual Bazaar sale tax is 1.25%, which the Bazaar Flipper perk can reduce.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features">Bazaar sales tax</a>
                                <br />
                                <strong>Example:</strong> Buy at 1,000 and sell at 1,100 for a gross margin of 10%. After 1.25% tax on the sale you receive about 1,086.25 coins, for 86.25 coins profit per unit and an 8.625% net margin before in-game rounding.
                                <br />
                                <strong>Break-even:</strong> Divide the buy price by (1 − tax rate). At 1.25%, buying for 1,000 breaks even at about 1,012.66 coins. Round up to a valid listing price as needed. If you have to instant-sell at 980, you lose about 32.25 coins per unit at that rate.
                                <br />
                                <strong>How to use:</strong> Compare net margins such as 3–8% on active products, 10–20% on slower products, and 20% or more on niche trades. Check whether there are recent sales near your exit price.
                            </CardText>

                            <CardTitle as="h3">Buy/Sell wall heights (order liquidity)</CardTitle>
                            <CardText>
                                <strong>Definition:</strong> How many units are available at the current buy wall and sell wall.
                                <br />
                                <strong>Why it matters:</strong> Large orders can absorb more activity at one price and can make your order take longer to fill. Thin walls can move the quote when a small number of units trade.
                                <br />
                                <strong>Example:</strong>
                                <br />
                                Buy wall: 50k units at 1,000 coins can absorb more instant sales at that price
                                <br />
                                Sell wall: 5k units @ 1,100 coins (weak, could jump if someone buys it all)
                                <br />
                                <strong>Red flag:</strong> If the top sell offer accounts for &lt;1% of daily volume, check the offers behind it. The next price can be much higher after it fills or is canceled.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Types_of_trades">How Bazaar trades fill</a>
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How to filter items using Bazaar Flips</CardTitle>

                            <CardTitle as="h3">Filter 1: Volume → sort descending</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Starting with busier items makes it easier to find markets where both order types regularly fill.
                                <br />
                                <strong>Start here for first 10 flips</strong>
                            </CardText>

                            <CardTitle as="h3">Check 2: Compare spreads around 3–10%</CardTitle>
                            <CardText>
                                <strong>Why:</strong> This range is one way to shortlist candidates. Calculate it from the buy-order and sell-offer prices.
                                <br />
                                Check the after-tax profit below 2% and look into the cause above 15%.
                            </CardText>

                            <CardTitle as="h3">Check 3: Look for less than 5% change in 24 hours</CardTitle>
                            <CardText>
                                <strong>Why:</strong> A move of 20% or more in 24 hours is a reason to check for events, supply changes, or manipulation.
                                <br />
                                Avoid unless you understand the catalyst (mayor perk, balance patch)
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Advanced: What to avoid</CardTitle>

                            <CardTitle as="h3">❌ Single-wall monopolies</CardTitle>
                            <CardText>
                                <strong>Red flag:</strong> One offer accounts for most of the visible stock near your target price, such as 80% of the sell wall on a low-volume item.
                                <br />
                                <strong>Why:</strong> A large offer changing or filling can move the quote. Model how a 20% price drop would affect your position before buying.
                                <br />
                                <strong>Example:</strong> A niche crafted item with 1k units/day, 1 seller at 50k price = avoid.
                            </CardText>

                            <CardTitle as="h3">❌ Items with recent huge price swings</CardTitle>
                            <CardText>
                                <strong>Red flag:</strong> 30%+ change in 24h
                                <br />
                                <strong>Why:</strong> Often driven by speculation, mayor perks, or patches. Wait for stabilization.
                                <br />
                                <strong>Tool:</strong> Use <Link href="/topMovers">Top Movers</Link> to spot these (avoid anything in top 10 most volatile).
                            </CardText>

                            <CardTitle as="h3">❌ Items with crashing buy walls</CardTitle>
                            <CardText>
                                <strong>Red flag:</strong> Buy wall price drops 5%+ in an hour
                                <br />
                                <strong>Why:</strong> You may have to accept a lower resale price if demand keeps falling.
                                <br />
                                <strong>Fix:</strong> Wait for stabilization (check 1h later). Flip only after recovery.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Market segmentation: Which items to pick</CardTitle>

                            <CardTitle as="h3">Candidates to check first for volume</CardTitle>
                            <CardText>These example daily figures are unverified. Check the latest numbers before assigning an item to a volume tier.</CardText>
                            <ul>
                                <li><Link href="/item/ENCHANTED_SUGAR_CANE">Enchanted Sugar Cane</Link> (example 50k+/day)</li>
                                <li>Enchanted Wheat (40k+/day)</li>
                                <li>Bone (30k+/day)</li>
                                <li><Link href="/item/ENCHANTED_COBBLESTONE">Enchanted Cobblestone</Link> (example 25k+/day)</li>
                            </ul>

                            <CardTitle as="h3">More candidates for active trading</CardTitle>
                            <ul>
                                <li>Enchanted Potato / Carrot</li>
                                <li>Revenant Flesh (Slayer)</li>
                                <li>Tarantula Web (Slayer)</li>
                                <li>Ender Pearls</li>
                            </ul>

                            <CardTitle as="h3">Medium volume (intermediate)</CardTitle>
                            <ul>
                                <li>Enchanted Books (specific tiers)</li>
                                <li>Crafted Enchanted Blocks</li>
                                <li>Refined Diamond and Enchanted Gold Block.{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Gold_Block">Enchanted Gold Block</a></li>
                                <li>Wolf Tooth (Slayer).{" "}<a href="https://hypixelskyblock.minecraft.wiki/w/Sven_Packmaster#Drops">Sven Packmaster drops</a></li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Tools and pages to use</CardTitle>
                            <ul>
                                <li><strong><Link href="/bazaar">Bazaar Flips</Link></strong> — primary tool, sort by Volume ⇩ for beginners</li>
                                <li><strong><Link href="/topMovers">Top Movers</Link></strong> — see volatility, avoid high-risk items</li>
                                <li><strong><Link href="/flipper">AH Flipper</Link></strong> — unique items (pets, gear), high margin alternative</li>
                                <li><strong><Link href="/crafts">Craft Flips</Link></strong> — crafting recipes, sometimes beat Bazaar margins</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">FAQ: Item selection</CardTitle>
                            <CardTitle as="h3">What if I can only afford 100k— which item should I flip?</CardTitle>
                            <CardText>
                                Pick items priced under 10k per unit. For a hypothetical item priced at 800–1,200 coins, 100k buys about 83–125 units before setting aside a reserve. Start with a smaller batch and check activity on both sides.
                            </CardText>

                            <CardTitle as="h3">Should I specialize in one item or diversify?</CardTitle>
                            <CardText>
                                <strong>Diversify at first:</strong> Flip 3–5 items to learn market patterns and reduce risk. Once comfortable, you can specialize in 1–2 high-volume items.
                            </CardText>

                            <CardTitle as="h3">How often should I change items?</CardTitle>
                            <CardText>
                                <strong>Weekly review:</strong> Check if an item is losing money (bought high, sold low) 2+ times. If so, replace with higher-volume item. Winners: keep flipping.
                            </CardText>

                            <CardTitle as="h3">Can I flip niche items with &lt;1k daily volume?</CardTitle>
                            <CardText>
                                <strong>Not recommended for beginners.</strong> Risk of holding losses is too high. Build capital on 10k+ volume items first, graduate to niche once you have 20M+.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Related guides</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — live filterable list</li>
                                <li><Link href="/guides/getting-started-with-flipping">Getting Started with Flipping</Link></li>
                                <li><Link href="/guides/how-to-flip">How to Flip (step-by-step)</Link></li>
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
