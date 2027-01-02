import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardText, CardTitle, Col, Container, Row } from "react-bootstrap";
import { getCanonicalUrl, getHeadMetadata } from "../../../utils/SSRUtils";
const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";
export const metadata: Metadata = getHeadMetadata(
    "Hypixel SkyBlock NPC Flipping Guide | NPC to Bazaar, AH & Reverse",
    "Buy from NPCs and resell on the Bazaar or Auction House, or buy from players and sell to NPCs. Includes stock limits, trading fees, and worked examples.",
    undefined,
    [],
    "Hypixel SkyBlock NPC Flipping Guide",
    getCanonicalUrl("/guides/npc-flipping-guide")
);

export default function NpcFlippingGuidePage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Hypixel SkyBlock NPC Flipping Guide</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                NPC flipping in Hypixel SkyBlock involves three main strategies: buying from an NPC to resell on the <Link href="/bazaar">Bazaar</Link>, buying from an NPC to list on the Auction House (AH), or buying below the NPC sell price to cash out instantly (<Link href="/reverseNpc">Reverse NPC Flipping</Link>).
                            </CardText>
                            <CardText>
                                Your success depends on exit speed, fee management, and daily NPC limits. Fixed NPC pricing makes market entry easy. The challenge lies in finding high-volume items with profitable spreads. Use the SkyCofl <Link href="/npc">NPC Flips</Link> and <Link href="/reverseNpc">Reverse NPC Flips</Link> tools to find live opportunities.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">SkyCofl Mod Integration</CardTitle>
                            <CardText>
                                Run <code>/cofl npc</code> in the SkyCofl mod to find reverse NPC flips. The command can show your daily 500M coin NPC sell-cap usage when your player data is available. See the <Link href="/wiki/mod-commands#npccommand">mod command reference</Link>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">The Three NPC Routes</CardTitle>
                            <ul>
                                <li><strong>NPC to Bazaar:</strong> Fast route for bulk materials. Buy from NPCs and sell through a Bazaar sell offer, or instantly if the buy orders pay enough.</li>
                                <li><strong>NPC to Auction House:</strong> Slower route for niche items. Potentially larger margins, with sale frequency varying by item.</li>
                                <li><strong>Reverse NPC (Bazaar/AH to NPC):</strong> Buy below the merchant payout and sell to a merchant with sufficient remaining sell allowance.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">1. NPC to Bazaar</CardTitle>
                            <CardText>
                                This is the default NPC flipping method. You buy at a fixed NPC price and sell into the high-volume Bazaar market. Builder materials and utility items are candidates to check for steady demand. The Bazaar unlocks at SkyBlock Level 7. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">Bazaar mechanics</a>.
                            </CardText>
                            <CardTitle as="h3">Execution Steps</CardTitle>
                            <ol>
                                <li>Check <Link href="/npc">NPC Flips</Link> and confirm the merchant’s price and remaining stock.</li>
                                <li>Prioritize items with high daily volume over absolute margin.</li>
                                <li>Buy a test batch from the NPC to confirm the current price spread.</li>
                                <li>Check what a Bazaar instant sell pays for your quantity or list a sell offer if the price and expected wait work for you.</li>
                                <li>Stop when you hit daily NPC buy limits or the margin compresses.</li>
                            </ol>
                            <CardTitle as="h4">Walkthrough example with Packed Ice</CardTitle>
                            <CardText>
                                The Builder stocks Packed Ice at a base price of 9 coins, so a stack costs 576 coins. If your Bazaar sell offer fills
                                at 20 coins each, the stack returns 1,264 coins after the standard 1.25% Bazaar tax, or about 688 profit. If you sell instantly
                                to a buy order at 1 coin each, you get about 63 coins and lose about 513. Check the{' '}
                                <Link href="/item/PACKED_ICE">current Packed Ice prices</Link> before buying. See the{' '}
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Packed_Ice#Shop_Purchases">Packed Ice shop entry</a> and{' '}
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading">Bazaar trading rules</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">2. NPC to Auction House</CardTitle>
                            <CardText>
                                This strategy relies on Auction House demand rather than Bazaar liquidity. It works best for niche items, furniture, or upgrade materials not supported by the Bazaar. You must account for AH listing fees and taxes.
                            </CardText>
                            <CardTitle as="h3">Execution Steps</CardTitle>
                            <ol>
                                <li>Use <Link href="/npc">NPC Flips</Link> and look for an item you can auction.</li>
                                <li>Verify recent AH sales data. High margins on items that never sell are traps.</li>
                                <li>Calculate your net profit including AH taxes. Pair with our <Link href="/guides/avoid-taxes-and-losses">Tax Guide</Link>.</li>
                                <li>List a small test batch to check the sell-through rate before buying in bulk.</li>
                            </ol>

                            <CardTitle as="h4">Walkthrough example with the Promising Pickaxe</CardTitle>
                            <CardText>
                                The Mining Merchant sells the Promising Pickaxe for 35 coins and the pickaxe can be auctioned. See the{' '}
                                <a href="https://hypixelskyblock.minecraft.wiki/w/Promising_Pickaxe">Promising Pickaxe shop entry</a>.
                            </CardText>
                            <ul>
                                <li><strong>Buy:</strong> Pay 35 coins at the Mining Merchant.</li>
                                <li><strong>Sell:</strong> List on the Auction House. Use 90,000 coins as a hypothetical sale price for this calculation.</li>
                                <li><strong>Spread:</strong> 89,965 coins before listing and sale fees.</li>
                                <li><strong>Volume:</strong> Check recent completed sales of comparable pickaxes before buying multiple copies. Tools can sell less often than bulk materials like Packed Ice.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">3. Reverse NPC Flipping</CardTitle>
                            <CardText>
                                Buy items from the Bazaar or Auction House for less than their NPC payout and sell them to a merchant. Confirm that the merchant accepts the item and that the full sale fits within your daily allowance.
                            </CardText>
                            <CardTitle as="h3">Execution Steps</CardTitle>
                            <ol>
                                <li>Open <Link href="/reverseNpc">Reverse NPC Flips</Link> or run <code>/cofl npc</code>.</li>
                                <li>Prioritize items with fast fill speeds on buy orders.</li>
                                <li>Set up Bazaar buy orders below the NPC sell value.</li>
                                <li>Once orders fill, immediately sell the inventory to an NPC.</li>
                                <li>Check your remaining daily NPC sale allowance before buying. The full sale proceeds count toward the cap.</li>
                            </ol>
                            <CardTitle as="h4">Walkthrough example with Enchanted Snow Blocks</CardTitle>
                            <CardText>
                                <strong>Scenario.</strong> <em>Enchanted Snow Blocks</em> sell to merchants for 600 coins each. This example assumes a Bazaar buy order fills at 592 coins each. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Snow_Block">Enchanted Snow Block shop value</a>.
                            </CardText>
                            <ul>
                                <li><strong>Buy:</strong> A buy order for 71,680 blocks at 592 coins costs 42,434,560 coins if filled. Start with one stack for 37,888 coins to check the trade.</li>
                                <li><strong>Wait:</strong> Let the buy orders fill over time as players instant-sell to the Bazaar.</li>
                                <li><strong>Sell:</strong> Sell to an NPC merchant at 600 coins each. A full order requires 43,008,000 coins of remaining NPC sell allowance.</li>
                                <li><strong>Profit:</strong> The spread is 8 coins per block, 512 coins for one stack, or 573,440 coins at the full example quantity.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Crucial Flipping Factors</CardTitle>
                            <ul>
                                <li><strong>Volume over Margin:</strong> A 3% margin that fills often can earn more than a 20% margin with few sales.</li>
                                <li><strong>Net Profit:</strong> Always factor AH and Bazaar taxes into your target margin.</li>
                                <li><strong>NPC purchase stock:</strong> Many shop materials have a daily buy limit of 640. Some shops share stock. Diaz&apos;s Shopping Spree raises eligible limits tenfold. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Shops">merchant stock rules</a>.</li>
                                <li><strong>NPC sale cap:</strong> The 500M coin daily cap resets at midnight UTC. See the <a href="https://hypixel.net/threads/hypixel-skyblock-0-23-5-dungeonbreaker-pity-system-ironman-ws-and-more.5998589/">official sell-cap change</a> and <a href="https://hypixelskyblock.minecraft.wiki/w/Coins#Selling">reset details</a>.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Route Comparison</CardTitle>
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>Route</th>
                                        <th>Best Exit Market</th>
                                        <th>Speed</th>
                                        <th>Risk Level</th>
                                        <th>Key Metric to Watch</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>NPC to Bazaar</td>
                                        <td>Commodity demand</td>
                                        <td>Fast</td>
                                        <td>Low</td>
                                        <td>Daily volume & buy limits</td>
                                    </tr>
                                    <tr>
                                        <td>NPC to AH</td>
                                        <td>Niche demand</td>
                                        <td>Slow</td>
                                        <td>Medium</td>
                                        <td>Sell-through rate & fees</td>
                                    </tr>
                                    <tr>
                                        <td>Reverse NPC</td>
                                        <td>NPC price floor</td>
                                        <td>Medium</td>
                                        <td>Low</td>
                                        <td>Order fill speed & sell cap</td>
                                    </tr>
                                </tbody>
                            </table>

                            <CardTitle as="h2" className="mt-4">SkyCofl Flipping Workflow</CardTitle>
                            <ol>
                                <li>Find NPC purchase opportunities via <Link href="/npc">NPC Flips</Link>.</li>
                                <li>Validate liquid exits using <Link href="/bazaar">Bazaar Flips</Link> and compare the daily volume shown in NPC Flips.</li>
                                <li>Research niche exits in the <Link href="/flipper">AH Flipper</Link>.</li>
                                <li>Compare market prices with merchant payouts using <Link href="/reverseNpc">Reverse NPC Flips</Link> or <code>/cofl npc</code>.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Related Tools and Guides</CardTitle>
                            <ul>
                                <li><Link href="/npc">NPC Flips</Link> - Find buy-from-NPC routes with Bazaar and AH value comparisons.</li>
                                <li><Link href="/reverseNpc">Reverse NPC Flips</Link> - Find market prices below merchant payouts.</li>
                                <li><Link href="/bazaar">Bazaar Flips</Link> - Validate liquid commodity exits.</li>
                                <li><Link href="/flipper">AH Flipper</Link> - Research niche Auction House exits.</li>
                                <li><Link href="/guides/how-to-start-flipping-with-no-money">How to Start Flipping with No Money</Link> - Early-game market context.</li>
                                <li><Link href="/guides/avoid-taxes-and-losses">Avoid Taxes and Losses</Link> - Protect margins on Bazaar and AH exits.</li>
                            </ul>
                            
                            <div className="mt-4">
                                <Link href="/guides" passHref>
                                    Back to Guides
                                </Link>
                            </div>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
