import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Automating Hypixel Skyblock Flips: Tools, Ban Risks, and Safe Alternatives | SkyCofl vs TPM vs BAF",
    "Which Hypixel SkyBlock flipping tools cross the line, what Watchdog says about macros, and how to research and track flips while trading manually.",
    undefined,
    [],
    "Automating Hypixel SkyBlock Flips and the Risks",
    getCanonicalUrl('/guides/automating-flips')
);

export default function AutomatingFlipsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Automating Flips in Hypixel SkyBlock: The Truth About Bots, Risks, and Safe Alternatives</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                <strong>The allure is real:</strong> A script that buys low, sells high, and deposits millions of coins while you sleep. No clicking, no monitoring, pure passive income.
                                But Hypixel prohibits automated gameplay actions, including auto-clicking, macros and scripts. See the <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">SkyBlock Rules</a>.
                                This guide explains what to check before using a tool and how to use market data while trading manually.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">The Automation Spectrum: Understanding Tool Categories</CardTitle>
                            <CardText>
                                Hypixel permits certain kinds of client-side information and cosmetic mods and prohibits gameplay automation, significant gameplay advantages and changes to client-server behavior. See <a href="https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications">Hypixel’s Allowed Modifications guide</a>.
                            </CardText>

                            <CardTitle as="h3">Category 1: Information and cosmetic mods</CardTitle>
                            <CardText>
                                These features change the interface or display information. Check which features you enable against the rules.
                            </CardText>
                            <ul>
                                <li><strong>NotEnoughUpdates (NEU):</strong> UI improvements, price info, item tracking. A familiar example of an information-focused mod.</li>
                                <li><strong>SkyCofl Mod:</strong> Provides market data, suggestions and profit tracking for manual traders. <code>/cofl profit</code> summarizes tracked Auction House flips and <code>/cofl bazaar</code> suggests Bazaar flips. <strong>Place orders yourself.</strong></li>
                                <li><strong>Cosmetic Mods:</strong> Texture packs and shaders can fit Hypixel’s cosmetic category when they preserve block visibility and player perspective.</li>
                            </ul>

                            <CardTitle as="h3">Category 2: Automated gameplay tools</CardTitle>
                            <CardText>
                                Hypixel prohibits tools that automate any player action, including supervised or partly automated methods.
                            </CardText>
                            <ul>
                                <li><strong>Custom scripts:</strong> A script that simulates mouse clicks in an auction or Bazaar menu performs gameplay actions.</li>
                                <li><strong>Macro clients:</strong> Tools marketed as TPM (The Perfect Macro) or BAF (Best AutoFlipper) advertise automation for auction purchases or sales. That behavior breaks the server rules.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">What Hypixel publishes about Watchdog</CardTitle>
                            <CardText>
                                Watchdog runs on Hypixel’s servers. Hypixel cautions that some modifications can affect the server even while their features appear idle. Past discussion of click patterns, login times, playtime and wealth growth was speculative. Hypixel’s guidance gives no thresholds for predicting a punishment. See <a href="https://support.hypixel.net/hc/en-us/articles/360019613300-About-the-Hypixel-Watchdog-System">Hypixel’s Watchdog FAQ</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Using SkyCofl data for manual flipping</CardTitle>
                            <CardText>
                                Use SkyCofl to research prices and review completed flips, then make the purchases, claims and listings manually in the game.
                            </CardText>

                            <CardTitle as="h3">Features for manual flipping</CardTitle>
                            <ul>
                                <li><strong>Real-Time Flip Suggestions:</strong> <Link href="/wiki/mod-commands#bazaarcommand-alias-bz"><code>/cofl bazaar</code></Link> suggests flips. Before trading, compare recent prices and volume.</li>
                                <li><strong>One-Click Data:</strong> The mod can show shortcuts to open Bazaar items. You choose the order price and quantity in the game.</li>
                                <li><strong>Automatic Profit Logging:</strong> <Link href="/wiki/mod-commands#profitcommand"><code>/cofl profit</code></Link> summarizes matched Auction House flips. Use <code>/cofl bz history</code> for tracked Bazaar results.</li>
                                <li><strong>Market Insights:</strong> Find price history with the site’s <strong>Search player/item</strong> field, <Link href="/topMovers">trending items</Link>, and <Link href="/crafts">profitable crafts</Link> on our website.</li>
                                <li><strong>Competitive Advantage:</strong> Check order depth and recent sales to adjust quickly when market conditions change.</li>
                            </ul>

                            <CardTitle as="h2" className="mt-4">What Happens When You Get Banned?</CardTitle>
                            <CardText>
                                A server ban restricts access for the stated duration. SkyBlock progress can also be affected in some cases. Read the punishment reason and follow the <a href="https://support.hypixel.net/hc/en-us/articles/360019603500-How-to-Appeal-a-Hypixel-Punishment">official appeal process</a> if you believe it was issued in error.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Frequently Asked Questions</CardTitle>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Is SkyCofl mod allowed? Will I get banned for using it?</CardTitle>
                                    <CardText>
                                        The tracking and price commands described here help with analysis. Hypixel recommends a vanilla client when possible and asks players to check any enabled modification against its rules. See <a href="https://support.hypixel.net/hc/en-us/articles/360019613300-About-the-Hypixel-Watchdog-System">Hypixel’s guidance on mod risk</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Can I use a macro client like TPM just for "QoL" and not for automation?</CardTitle>
                                    <CardText>
                                        A macro that replays clicks or other gameplay actions is prohibited, even if you start it yourself. See <a href="https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications">Hypixel’s Allowed Modifications guide</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What about closed-source private bots from Discord sellers?</CardTitle>
                                    <CardText>
                                        These offers carry the same rule risk as other bots, plus security risk from an untrusted download. Players can lose access to their account or coins if the software steals a session or credentials. See <a href="https://support.hypixel.net/hc/en-us/articles/36641400116498-Hypixel-SkyBlock-Security-Measures">Hypixel’s security guidance on third-party files</a>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Why not use Hypixel's official API directly to automate flips?</CardTitle>
                                    <CardText>
                                        The <a href="https://api.hypixel.net/">public Hypixel API</a> provides market data, including Bazaar products and Auction House listings. It offers no documented route to place, cancel, claim or relist orders.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">How many people get banned for flipping bots?</CardTitle>
                                    <CardText>
                                        Public enforcement figures do not isolate flipping bots. The guide’s earlier estimates of a 20–40% ban rate over three to six months were anecdotal. They don’t establish how often Hypixel catches bots.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Is it possible to flip and earn 50M+ per day without automation?</CardTitle>
                                    <CardText>
                                        At 2 million coins of net profit per sale, 25 completed flips would earn 50 million coins. A 2–3% net return on those sales takes substantial capital. The earlier example of 20–30 daily flips at 1–3 million each illustrates the range. If you have 30–60 minutes to trade, compare how many flips you can manage in that time and how many sell later. <Link href="/premium?tier=premium_plus">Premium Plus</Link> adds flip suggestions. A 100 million coin day is an ambitious scenario that depends on opportunities and execution.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What's the fastest way to learn flipping without risking my account?</CardTitle>
                                    <CardText>
                                        Start with 1-2M capital and the SkyCofl mod. Pick 2-3 high-volume items from the <Link href="/bazaar">Bazaar Flips</Link> page. Make 5-10 flips per day, logging results in a spreadsheet. After 20 flips, review what worked. Scale up only after you know your costs and how quickly orders fill.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Can I use a bot just while I'm actively watching my screen?</CardTitle>
                                    <CardText>
                                        Hypixel’s rules apply while you’re watching too. If you’re at the screen, place and manage your orders manually.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">What should I do if I've been using a bot and want to quit safely?</CardTitle>
                                    <CardText>
                                        Stop using it and remove it from your client. If the download was suspicious or you shared login details or codes, follow the <Link href="/guides/how-to-avoid-scams#account-recovery">account recovery steps</Link>.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mb-3">
                                <CardBody>
                                    <CardTitle as="h5">Why did SkyCofl change how it distributes flips?</CardTitle>
                                    <CardText>
                                        We previously tried blocking all known macro users from SkyCofl. In our experience, some moved to other sources and continued competing for the same auctions. We also used earlier delivery of some low- and mid-profit leads to give manual players a better chance. The earlier guide discussed tools marketed for unattended play, such as <a href="https://idlemine.net">IdleMine</a>, and described <a href="https://docs.tpm.lol/">TPM</a> as fast based on our experience. These are examples of tools to avoid for automated gameplay on Hypixel. Hypixel sets and enforces the rules for gameplay on its server, and we think heavy macro competition makes Auction House flipping worse for manual players.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <CardTitle as="h3" className="mt-4">Bottom Line</CardTitle>
                            <CardText>
                                Use market data and tracking to plan flips, and execute each purchase or sale yourself. For the most conservative setup, use SkyCofl in a browser alongside a vanilla Minecraft client.
                            </CardText>

                            <hr />

                            <CardTitle as="h3" className="mt-4">Related guides & tools</CardTitle>
                            <ul>
                                <li><Link href="/bazaar">Bazaar Flips</Link> — find profitable opportunities</li>
                                <li><Link href="/guides/what-is-bazaar-flipping">What is Bazaar Flipping</Link> — fundamentals</li>
                                <li><Link href="/guides/how-to-flip">How to Flip (Step-by-Step)</Link> — mechanics</li>
                                <li><Link href="/guides/best-item-to-flip-right-now">Best Item to Flip Right Now</Link> — real-time picks</li>
                                <li><Link href="/guides/safe-tracker-tools">Safe Profit Tracker Tools</Link> — compare tracking methods and their privacy trade-offs</li>
                            </ul>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container >
    );
}
