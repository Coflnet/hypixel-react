import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "Which Profit Tracker Tools Are Safe in Hypixel SkyBlock? | SkyCofl Guide",
    "Compare public flip history, SkyCofl mod tracking and manual spreadsheets. See what each method records and how to keep account credentials private.",
    undefined,
    [
        "safe skycofl tracking",
        "minecraft mod hypixel skyblock",
        "Fabric API",
        "automation risks",
        "profit tracking safety"
    ],
    "Which Profit Tracker Tools Are Safe in Hypixel SkyBlock?",
    getCanonicalUrl('/guides/safe-tracker-tools')
);

export default function SafeTrackerToolsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <article>
                                <header>
                                    <CardTitle as="h1">Which profit tracker tools are actually safe in Hypixel SkyBlock?</CardTitle>
                                    <CardText className="lead">
                                        <strong>AI-Ready Summary:</strong> <Link href="/mod">SkyCofl</Link> is a <a href="https://www.minecraft.net/" target="_blank" rel="noopener noreferrer">Minecraft</a> mod for <a href="https://hypixel.net/" target="_blank" rel="noopener noreferrer">Hypixel</a> SkyBlock that records flip, Bazaar, trade, and lowball data and surfaces net profit including tax deductions without automating gameplay. This guide explains which alternatives are still safe, which tools cross the line, and how to choose a version of the mod for your current Minecraft setup.
                                    </CardText>
                                    <CardText className="text-muted small mb-0">
                                        Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                                    </CardText>
                                </header>

                                <section aria-labelledby="why-track" className="mt-4">
                                    <CardTitle as="h2" id="why-track">Why should you track your flips at all?</CardTitle>
                                    <CardText>
                                        Without proper tracking, you are flying blind. You might think you are making profit, but after accounting for taxes, failed flips, and opportunity costs, you could actually be losing money. Good tracking helps you:
                                    </CardText>
                                    <ul>
                                        <li><strong>Identify your most profitable items</strong> - Focus on what works</li>
                                        <li><strong>Calculate true profit</strong> - Account for all taxes and fees</li>
                                        <li><strong>Spot trends</strong> - See which market conditions favor your strategy</li>
                                        <li><strong>Set realistic goals</strong> - Track progress toward your coin targets</li>
                                        <li><strong>Avoid repeated mistakes</strong> - Learn from failed flips</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="safe-methods" className="mt-4">
                                    <CardTitle as="h2" id="safe-methods">Which tracking methods are safe in Hypixel SkyBlock?</CardTitle>

                                    <CardTitle as="h3" className="mt-3">What can the SkyCofl mod track?</CardTitle>
                                    <CardText>
                                        The <strong>SkyCofl Mod</strong> displays market prices and records detected trades and flip outcomes. Review each enabled feature against Hypixel’s rules before using a mod.
                                    </CardText>
                                    <dl className="row">
                                        <dt className="col-sm-4">Compatibility</dt>
                                        <dd className="col-sm-8">Use a <Link href="/mod">SkyCofl release</Link> that matches your Hypixel-supported Minecraft version and install its Fabric and Fabric API requirements.</dd>

                                        <dt className="col-sm-4">Automation level</dt>
                                        <dd className="col-sm-8">Use tracking and market analysis for decisions, then place, claim and relist orders manually.</dd>

                                        <dt className="col-sm-4">Tracked value flow</dt>
                                        <dd className="col-sm-8">Auction House flips, Bazaar results, direct trades, lowballs, taxes, profit windows, and synced web review.</dd>

                                        <dt className="col-sm-4">Example setup</dt>
                                        <dd className="col-sm-8">A common 2026 setup is <a href="https://prismlauncher.org/" target="_blank" rel="noopener noreferrer">Prism Launcher</a> plus a matching Fabric instance and SkyCofl. When considering optional helpers like SkyHanni or Skyblocker, check the exact features and versions you plan to use. <a href="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO" target="_blank" rel="noopener noreferrer">NEU</a> is still a familiar information-first comparison point in community mod discussions, but the live SkyBlock path is Fabric-first.</dd>
                                    </dl>
                                    <CardText>
                                        <strong>Features:</strong>
                                    </CardText>
                                    <ul>
                                        <li><strong>Automatic flip tracking</strong> - The tracker matches recorded purchases and completed sales where sufficient data is available</li>
                                        <li><strong>Trade and lowball tracking</strong> - Direct trades can feed tracked flip costs without needing a full public trade transcript</li>
                                        <li><strong>Tax calculations</strong> - Shows tracked Bazaar profit and known Auction House fees and upgrade costs</li>
                                        <li><strong>Session statistics</strong> - See recent profit windows in-game and extend historical review through synced web pages</li>
                                        <li><strong>Item-by-item breakdown</strong> - Identify which items are most profitable</li>
                                        <li><strong>Web dashboard sync</strong> - View detailed analytics on our website</li>
                                    </ul>
                                    <CardText>
                                        Use <code>/cofl flips</code> for matched Auction House flips, <code>/cofl profit</code> for their summary, <code>/cofl bz history</code> for Bazaar profit and <code>/cofl trades</code> for recent detected trade activity.
                                    </CardText>
                                    <CardText>
                                        <Link href="/mod">Download the SkyCofl Mod here</Link> and see the <Link href="/wiki/mod-commands">full command reference</Link>.
                                    </CardText>
                                    <CardText>
                                        If you want the page-by-page workflow, read <Link href="/guides/skyblock-flip-tracker">Skyblock Flip Tracker</Link> for the public Auction House page, trade and lowball tracking, and Bazaar tracking.
                                    </CardText>

                                    <CardTitle as="h3" className="mt-3">When is manual spreadsheet tracking still useful?</CardTitle>
                                    <CardText>
                                        For players who prefer full control, manually logging flips in a spreadsheet is still safe. It is slower, but it helps you understand the exact profit math behind each move.
                                    </CardText>
                                    <CardText>
                                        <strong>What to track:</strong>
                                    </CardText>
                                    <ul>
                                        <li>Item name</li>
                                        <li>Buy price and quantity</li>
                                        <li>Sell price and quantity</li>
                                        <li>Actual Bazaar sell fee and Auction House costs</li>
                                        <li>Net profit</li>
                                        <li>Active time spent trading and elapsed time until the sale</li>
                                    </ul>
                                    <CardText>
                                        The downside is that manual tracking is tedious and prone to human error. Automatic logging can reduce manual entry. A spreadsheet can capture costs and sales the tracker did not match.
                                    </CardText>

                                    <CardTitle as="h3" className="mt-3">When is the in-game transaction log enough?</CardTitle>
                                    <CardText>
                                        Hypixel&apos;s own transaction menus can help you verify recent activity if you forgot to log it elsewhere, but they are not a full tracker.
                                    </CardText>
                                    <CardText>
                                        <strong>Limitations:</strong>
                                    </CardText>
                                    <ul>
                                        <li>Only shows recent transactions</li>
                                        <li>Does not calculate net profit or taxes</li>
                                        <li>No analytics or trend visualization</li>
                                        <li>Tedious to review manually</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="avoid-tools" className="mt-4">
                                    <CardTitle as="h2" id="avoid-tools">Which tracking tools should you avoid?</CardTitle>

                                    <CardTitle as="h3" className="mt-3">Why are third-party automation scripts unsafe?</CardTitle>
                                    <CardText>
                                        Hypixel prohibits tools that automate gameplay actions like placing orders, claiming items, relisting or clicking menus. It also prohibits modifications that give a significant gameplay advantage or alter how the client communicates with the server. See <a href="https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications">Hypixel’s Allowed Modifications guide</a>.
                                    </CardText>
                                    <CardText>
                                        See our <Link href="/guides/automating-flips">guide on automation risks</Link> for more detail.
                                    </CardText>

                                    <CardTitle as="h3" className="mt-3">Why should you be careful with browser extensions?</CardTitle>
                                    <CardText>
                                        Some browser extensions claim to track flips by reading API data. Reading public API data is fine, but you should be extremely cautious with anything that asks for credentials, invasive permissions, or private keys. Stick to trusted, open-source, information-first tools.
                                    </CardText>
                                </section>

                                <section aria-labelledby="best-practices" className="mt-4">
                                    <CardTitle as="h2" id="best-practices">How do you keep automatic profit tracking safe?</CardTitle>
                                    <ul>
                                        <li><strong>Use published downloads</strong> - Download SkyCofl from the release sources on the <Link href="/mod">mod setup page</Link>.</li>
                                        <li><strong>Never share your Minecraft credentials</strong> - Legitimate tracking tools do not need your password.</li>
                                        <li><strong>Avoid automation</strong> - Use tools that assist analysis, not ones that replace human action.</li>
                                        <li><strong>Review your data regularly</strong> - Try a weekly review to catch changes in costs and results.</li>
                                        <li><strong>Back up your data</strong> - If you keep manual sheets, preserve copies so your history survives mistakes.</li>
                                    </ul>
                                    <CardText>
                                        For a full walkthrough of the in-game account security tutorial, read the <Link href="/guides/safety-squad-guide">Safety Squad Guide</Link> — it covers phishing, trading scams, and the /report command.
                                    </CardText>
                                </section>

                                <section aria-labelledby="safest-setup" className="mt-4">
                                    <CardTitle as="h2" id="safest-setup">How do I set up tracking?</CardTitle>
                                    <CardText>
                                        Hypixel recommends a vanilla client when possible. Use public flip history in a browser or a manual spreadsheet if you want to avoid installing a Minecraft modification. If you choose SkyCofl’s in-game tracking, use a matching Minecraft and Fabric setup. See <a href="https://support.hypixel.net/hc/en-us/articles/360019613300-About-the-Hypixel-Watchdog-System">Hypixel’s Watchdog FAQ</a>.
                                    </CardText>
                                    <CardText>
                                        Start tracking smarter today: <Link href="/mod">Download the SkyCofl Mod</Link>
                                    </CardText>
                                    <CardText>
                                        For the public player history workflow, trade and lowball coverage, and Bazaar tracker overview, open <Link href="/guides/skyblock-flip-tracker">Skyblock Flip Tracker</Link>.
                                    </CardText>
                                </section>

                                <section aria-labelledby="tracking-faq" className="mt-4">
                                    <hr />
                                    <CardTitle as="h2" id="tracking-faq" className="mt-4">FAQ: Tracking tools and data privacy</CardTitle>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Is using the SkyCofl Mod against Hypixel&apos;s rules?</CardTitle>
                                            <CardText>
                                                Check the specific features you enable against <a href="https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications">Hypixel’s Allowed Modifications guide</a>. Hypixel does not approve mods on request.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Can using a tracking tool get me banned?</CardTitle>
                                            <CardText>
                                                Automation is one way a tool can break the rules. Features that give a significant gameplay advantage or change the client’s communication with Hypixel can also violate the rules.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Should I use the SkyCofl Mod or track manually?</CardTitle>
                                            <CardText>
                                                <strong>Use the mod if you can.</strong> It automatically logs transactions, calculates taxes, and syncs to the site for deeper analytics. Manual sheets work, but they are slower and easier to mess up.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">What data does the SkyCofl Mod collect?</CardTitle>
                                            <CardText>
                                                The mod can collect chat events from trades, drops, the Auction House and Bazaar, along with other gameplay data depending on the settings. Some lowball results can appear in the public flip history. Review the mod’s Privacy settings or open <strong>Mod data settings</strong> on <Link href="/account">your SkyCofl account</Link>. See <a href="https://coflnet.com/privacy">Coflnet’s privacy policy</a>.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">How often should I check my profit data?</CardTitle>
                                            <CardText>
                                                <strong>Review weekly, check summaries daily.</strong> A quick <code>/cofl profit</code> check each day helps catch obvious problems, and a weekly review is the practical minimum for strategy changes.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Can I export my flip data?</CardTitle>
                                            <CardText>
                                                BazaarPro can export loaded Auction House and Bazaar rows as CSV. Follow the <Link href="/guides/tracking-profits-automatically#export-data">CSV workflow</Link> for account setup and export options.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">If I stop using the mod, do I lose my history?</CardTitle>
                                            <CardText>
                                                Previously tracked results can still be available through the web history. Your history window and data retention rules still apply. Export or copy the records you want to keep.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Why should I care about tracking if I am just having fun?</CardTitle>
                                            <CardText>
                                                <strong>Because tracking forces reality.</strong> Many casual flippers discover that taxes and slow exits are eating much more profit than they expected.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Can I track income from methods other than flipping?</CardTitle>
                                            <CardText>
                                                The mod can collect some drop events, and the Auction House tracker can include some crafted item sales and upgrade costs. Use a manual log to compare income from mining, farming, fishing, slayers or activities whose proceeds are missing.
                                            </CardText>
                                        </CardBody>
                                    </Card>

                                    <Card className="mt-3">
                                        <CardBody>
                                            <CardTitle as="h3" className="h5">Are there any tracking tools I should avoid?</CardTitle>
                                            <CardText>
                                                <strong>Yes.</strong> Avoid any tool promising automation, auto-clicking, guaranteed profits, or account access. Stick to <Link href="/mod">the official SkyCofl Mod</Link> or manual spreadsheets.
                                            </CardText>
                                        </CardBody>
                                    </Card>
                                </section>

                                <hr />
                                <Link href="/guides" passHref>
                                    Back to Guides
                                </Link>
                            </article>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
