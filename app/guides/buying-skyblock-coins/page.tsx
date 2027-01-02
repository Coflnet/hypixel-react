import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Buying Hypixel Skyblock Coins: Read This Before You Risk a Ban",
    "Learn why third-party SkyBlock coin sales break Hypixel’s rules, how the official Gems and Booster Cookie route works, and how to earn coins in game.",
    undefined,
    [],
    "Buying Hypixel SkyBlock Coins and the Risks",
    getCanonicalUrl('/guides/buying-skyblock-coins')
);

export default function BuyingCoinsGuidePage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Buying Hypixel Skyblock Coins: Don’t Do It. Here’s Why (and What to Do Instead)</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Buying SkyBlock coins from a third-party seller violates <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">Hypixel’s SkyBlock Rules</a> and can lead to account penalties. Players also earn coins through manual flipping, trading and gameplay.
                            </CardText>
                            <CardText>
                                If you came here looking for automation, read <Link href="/guides/automating-flips">Automating Flips</Link> for Hypixel’s rules and a manual flipping workflow. SkyCofl offers free and Premium tools to help you check prices.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Hypixel’s rules on real-world trading</CardTitle>
                            <CardText>
                                <strong>Third-party coin sales are IRL trading</strong> (also called real-world trading or RWT). Hypixel prohibits exchanging game currency for payment outside the game. See the <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">SkyBlock Rules</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">What Are the Ban Risks and Consequences of IRL Trading?</CardTitle>
                            <ul>
                                <li><strong>Account penalties and lost progress.</strong> Hypixel can restrict access to the server or penalize the profile for disallowed activity.</li>
                                <li><strong>Timing can vary.</strong> A trade going through without immediate action gives you no assurance about its outcome.</li>
                                <li><strong>Scams and Chargebacks:</strong> RWT “markets” are rife with fraud—lost money, stolen accounts, or malware.</li>
                                <li><strong>Unknown source.</strong> A seller can offer coins from stolen accounts or bot farms. Hypixel holds players responsible for their own trades.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Why common coin-sale arrangements can put your account at risk</CardTitle>
                            <CardText>
                                Hypixel’s public rules describe prohibited transfers. Its documentation gives no reliable way to predict an enforcement outcome from a trade’s size or timing.
                            </CardText>
                            <ol>
                                <li><strong>Imbalanced transfers.</strong> Overbidding on an auction in exchange for something of real-world value is an example in Hypixel’s rules.</li>
                                <li><strong>Seller assurances.</strong> A seller’s label like “clean coins” gives you no independent record of where the coins came from.</li>
                                <li><strong>Repeated transfers.</strong> Regularly transferring materials or coins between profiles can also violate the separate rules on boosting.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">“Where Can I Buy Cheap Coins?”</CardTitle>
                            <CardText>
                                On a profile with Bazaar selling enabled, you can buy Gems from the <a href="https://store.hypixel.net/">Hypixel Store</a>, purchase tradeable Booster Cookies in the Community Shop and sell them on the Bazaar. Check the current sale price and fees before buying Gems. The soulbound Cookie from the <Link href="/guides/safety-squad-guide">Safety First quest</Link> is for your own use. See <a href="https://support.hypixel.net/hc/en-us/articles/360019604800-How-to-Use-the-Hypixel-Store">Hypixel’s Store guide</a> and the <a href="https://hypixelskyblock.minecraft.wiki/w/Booster_Cookie">community Booster Cookie reference</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">How to Spot Coin-Seller Scams (and Why to Avoid Them Anyway)</CardTitle>
                            <ul>
                                <li><strong>“100% Safe, No Ban” claims:</strong> A seller cannot guarantee the outcome of a prohibited trade.</li>
                                <li><strong>Too-cheap prices:</strong> A cheap offer can involve stolen coins, payment fraud or no delivery.</li>
                                <li><strong>Login requests:</strong> Keep your Microsoft password and sign-in codes private.</li>
                                <li><strong>Shady payments:</strong> Gift cards/crypto only? That’s a red flag.
                                </li>
                            </ul>
                            <CardText>
                                For in-game messages, use <code>/report &lt;player&gt;</code> and choose the matching chat channel. Report off-platform messages where they appeared. If you shared a code or opened a suspicious file, follow the <Link href="/guides/how-to-avoid-scams#account-recovery">account recovery steps</Link>. See <a href="https://support.hypixel.net/hc/en-us/articles/360019646359-How-to-Report-Rule-Breakers-on-Hypixel">Hypixel’s reporting instructions</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Safer Alternatives: Earn Big, Fast—Legit</CardTitle>
                            <CardText>
                                Manual flipping with free or Premium tools is an option if you enjoy trading. Players can build a bankroll over time, though returns depend on capital, demand and execution. SkyCofl previously estimated that users had earned over 1 trillion coins and that 80% of active flippers used the service. These are historical estimates without a published methodology.
                            </CardText>
                            <ul>
                                <li><strong>Bazaar Flipping (Beginner → Advanced):</strong> Start with <Link href="/bazaar">Bazaar Flips</Link>, then upgrade to <Link href="/premiumBazaar">Premium Bazaar</Link> for demand-spread flips. In-game, use <Link href="/wiki/mod-commands#bazaarcommand-alias-bz">/cofl bazaar</Link>.</li>
                                <li><strong>AH Flipping (Intermediate):</strong> Use <Link href="/flipper">AH Flipper</Link>, or <Link href="/wiki/mod-commands#ahflipscommand">/cofl ahflips</Link> with Premium, to find undervalued listings and relist for profit.</li>
                                <li><strong>Craft & Forge Flips:</strong> Check <Link href="/crafts">Craft Flips</Link> and the <Link href="/wiki/mod-commands#forgecommand">/cofl forge</Link> command to turn ingredients into profit.</li>
                                <li><strong>Data-Driven Decisions:</strong> Track earnings with <Link href="/wiki/mod-commands#profitcommand">/cofl profit</Link> and review history with <Link href="/wiki/mod-commands#flipscommand">/cofl flips</Link>.</li>
                            </ul>
                            <CardText>
                                For a broader overview, see <Link href="/guides/money-making-methods">Best Money Making Methods</Link> and <Link href="/guides/largest-bazaar-margins">Largest Bazaar Margins</Link>. Automating? Read <Link href="/guides/automating-flips">why that’s risky</Link> and how to stay safe.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Best Daily Activities for Competitive Progress</CardTitle>
                            <ul>
                                <li><strong>Daily Flips:</strong> Spend 30–90 minutes rotating high-volume Bazaar items; reinvest continuously.</li>
                                <li>
                                    <strong>Garden/Farming:</strong> Keep one optimized crop for steady income; swap to Mayor-boosted crops. See <Link href="/guides/greenhouse-guide">Greenhouse Guide</Link> for plot setup, watering, and mutation mechanics.
                                </li>
                                <li><strong>Gemstone Mining:</strong> High-gear players can hit top coins/hour in Crystal Hollows.</li>
                                <li><strong>Slayer/Dungeons:</strong> Push profitable tiers; sell drops on AH when demand spikes.</li>
                                <li><strong>Events:</strong> Track <Link href="/mayor">Mayor</Link> perks; see market <Link href="/topMovers">Top Movers</Link> and use <Link href="/wiki/mod-commands#mayorflipscommand">/cofl mayorflips</Link>.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">Build a Simple Grind Schedule</CardTitle>
                            <CardText>
                                Split your playtime into 3 blocks: (1) <strong>Flips</strong> (setup and rotate orders), (2) <strong>Active Method</strong> (farming/mining/slayer), (3) <strong>Review</strong> (<Link href="/wiki/mod-commands#profitcommand">/cofl profit</Link> and <Link href="/wiki/mod-commands#flipscommand">/cofl flips</Link>). Adjust weekly based on which block shows the best coins/hour.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Teams, Guilds, and Shared Rewards</CardTitle>
                            <CardText>
                                Join an active guild or co-op focused on flipping/mining. Share market intel, split tasks (one farms, one flips), and rotate event coverage for maximum uptime. Use <Link href="/wiki/mod-commands#chatcommand-alias-c">/cofl chat</Link> to network and collaborate. Only invite co-op members you trust with access to your shared island resources.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Follow Hypixel’s rules when trading</CardTitle>
                            <ul>
                                <li>Use the official trade menu; avoid off-menu “gifts” and imbalanced swaps.</li>
                                <li>Find the item’s price history with <strong>Search player/item</strong> and estimate your Auction House fees with <Link href="/wiki/mod-commands#ahtaxcommand-alias-t">/cofl ahtax</Link>.</li>
                                <li>Keep a record of big trades so you can reconcile costs and describe what happened if a dispute arises.</li>
                                <li>Complete the in-game <Link href="/guides/safety-squad-guide">Safety Squad quest</Link> for a hands-on tutorial on account security, phishing, and scam prevention.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">If You Were Banned for IRL Trading—What Now?</CardTitle>
                            <ol>
                                <li><strong>Appeal.</strong> If you believe the punishment was issued in error, follow the <a href="https://support.hypixel.net/hc/en-us/articles/360019603500-How-to-Appeal-a-Hypixel-Punishment">Hypixel appeal process</a>.</li>
                                <li><strong>Security.</strong> Secure your Microsoft and Discord accounts and remove suspicious tools.</li>
                                <li><strong>Return to manual play.</strong> If the punishment is lifted, follow the trading and modification rules when you return.</li>
                            </ol>

                            <hr />
                            <CardText>
                                <strong>Start with a small manual trade.</strong> Compare opportunities on <Link href="/bazaar">Bazaar Flips</Link>, <Link href="/premiumBazaar">Premium Bazaar</Link> or the <Link href="/flipper">Auction House Flipper</Link>. Then compare what you spent with what you collected after fees.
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
