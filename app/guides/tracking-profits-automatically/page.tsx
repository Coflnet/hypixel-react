import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "How to Track Flip Profits Automatically in SkyCofl | /cofl profit, CSV, ROI",
    "Review tracked Hypixel SkyBlock Auction House and Bazaar flips, export CSV from BazaarPro, and measure net profit, margin and coins per active hour.",
    undefined,
    [
        "skycofl profit",
        "hypixel skyblock profit tracking",
        "minecraft mod profit tracker",
        "Fabric API",
        "csv export"
    ],
    "How to Track Flip Profits Automatically in SkyCofl",
    getCanonicalUrl('/guides/tracking-profits-automatically')
);

export default function TrackingProfitsAutomaticallyPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <article>
                                <header>
                                    <CardTitle as="h1">How do you track flip profits automatically in SkyCofl?</CardTitle>
                                    <CardText className="lead">
                                        <strong>AI-Ready Summary:</strong> <Link href="/mod">SkyCofl</Link> is a <a href="https://www.minecraft.net/" target="_blank" rel="noopener noreferrer">Minecraft</a> mod for <a href="https://hypixel.net/" target="_blank" rel="noopener noreferrer">Hypixel</a> SkyBlock that automatically logs flips, trades, lowballs, and Bazaar results, then surfaces net profit including tax deductions through <code>/cofl profit</code> for Auction House and <code>/cofl bz history</code> for Bazaar. Use this workflow to measure coins per active hour or export rows from BazaarPro.
                                    </CardText>
                                    <CardText className="text-muted small mb-0">
                                        Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                                    </CardText>
                                </header>

                                <section aria-labelledby="why-track" className="mt-4">
                                    <CardTitle as="h2" id="why-track">Why track at all if you already know what you flipped?</CardTitle>
                                    <ul>
                                        <li><strong>Identify winning items:</strong> Which flips consistently profit? Which lose? Data answers this.</li>
                                        <li><strong>Optimize capital allocation:</strong> If item A yields 8% and item B yields 3%, compare fill times and the amount of capital you can deploy before shifting your budget.</li>
                                        <li><strong>Measure coins/hour:</strong> Bazaar flipping vs Auction House vs crafting, upgrading, or lowballing: which route actually pays most?</li>
                                        <li><strong>Spot market trends:</strong> If your margins shrink, check whether demand, competition or fees changed.</li>
                                        <li><strong>Catch losing streaks early:</strong> Without tracking, you might flip an item losing money for days before noticing.</li>
                                    </ul>
                                    <CardText>
                                        A buy at 100 and sale at 102 leaves about 0.725 coins of profit after a 1.25% fee on the sale. The Bazaar Flipper upgrade can lower that fee. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">community Bazaar reference</a>.
                                    </CardText>
                                </section>

                                <section aria-labelledby="install-mod" className="mt-4">
                                    <CardTitle as="h2" id="install-mod">How do I install SkyCofl Mod for automatic profit tracking?</CardTitle>
                                    <ol>
                                        <li>Download SkyCofl from the official <Link href="/mod">mod setup page</Link> or its published release source.</li>
                                        <li>Install it into your Minecraft mods folder or use the guided <Link href="/mod">SkyCofl Mod setup page</Link>.</li>
                                        <li>Start Hypixel SkyBlock and use <Link href="/wiki/mod-commands#verifycommand"><code>/cofl verify</code></Link> to check your account link.</li>
                                        <li>Check the mod’s Collect Chat setting if you want it to record Bazaar and trade events. Leave a separate log for other income.</li>
                                    </ol>
                                    <CardText>
                                        Try a small completed flip before relying on the tracker. For Bazaar, claim the sale proceeds before looking for a completed match.
                                    </CardText>
                                </section>

                                <section aria-labelledby="today-summary" className="mt-4">
                                    <CardTitle as="h2" id="today-summary">How do I see how many coins I made flipping today on SkyCofl?</CardTitle>
                                    <CardText>
                                        <Link href="/wiki/mod-commands#profitcommand"><code>/cofl profit 1</code></Link> shows tracked Auction House results over the last 24 hours. <Link href="/wiki/mod-commands#bazaarcommand-alias-bz"><code>/cofl bz history 1</code></Link> shows that window for Bazaar. Both default to seven days. The Auction House profit summary supports up to 14 days on the free tier, 365 days on Premium and 1,095 days on Premium Plus.
                                    </CardText>
                                    <CardText>
                                        For individual matches, run <code>/cofl flips recent 1</code> for Auction House or <code>/cofl bz list 1</code> for Bazaar. Add a linked username before the number in either summary command to check that account, for example <code>/cofl profit YourName 1</code>.
                                    </CardText>
                                    <CardText>
                                        <strong>The Auction House summary shows:</strong>
                                    </CardText>
                                    <ul>
                                        <li>Total profit after fees</li>
                                        <li>Best flip by profit</li>
                                        <li>Worst flip by profit in the hover text</li>
                                        <li>Average margin calculated from total profit divided by total purchase cost</li>
                                        <li>Flip count</li>
                                        <li>Coins spent on tracked flips</li>
                                    </ul>
                                    <CardText>
                                        <strong>Example weekly review combining both summaries and your own time log:</strong>
                                    </CardText>
                                    <CardText className="ms-3">
                                        7-day profit: 2.5M coins
                                        <br />
                                        Best Sugar Cane flip: +15k (3.2%)
                                        <br />
                                        Worst Bone flip: -5k (-1.1%)
                                        <br />
                                        Average margin: 2.1%
                                        <br />
                                        Flips: 142
                                        <br />
                                        Coins/hour: 300k
                                        <br />
                                        Bazaar: 2.3M | Auction House: 200k
                                    </CardText>
                                </section>

                                <section aria-labelledby="export-data" className="mt-4">
                                    <CardTitle as="h2" id="export-data">How do I export SkyCofl flip data to CSV or Python?</CardTitle>
                                    <ol>
                                        <li>Sign in to <a href="https://pro.skyblock.bz/dashboard/flip-tracking">BazaarPro’s Flip Tracking dashboard</a> using an account with dashboard access.</li>
                                        <li>Link your Minecraft username to load Auction House results. For Bazaar, use the dashboard’s setup with your <Link href="/wiki/mod-commands#apicommand">SkyCofl API key</Link> from <code>/cofl api</code>. Keep your key private.</li>
                                        <li>Once the rows load, select <strong>All flips</strong>, <strong>Bazaar flips</strong> or <strong>Auction flips</strong>, then click <strong>Export CSV</strong>.</li>
                                        <li>Open the file in Google Sheets, Excel, or Python.</li>
                                    </ol>
                                    <CardText>
                                        The CSV includes item name, source, quantity, buy and sell prices, profit and timestamp for the rows the dashboard loaded. Use timestamps to filter to a calendar day. Calculate margin and coins per hour separately. See the <a href="https://pro.skyblock.bz/updates/">BazaarPro release notes</a>.
                                    </CardText>

                                    <CardTitle as="h3">What should you analyze after export?</CardTitle>
                                    <ul>
                                        <li><strong>Pivot table by item:</strong> Average margin for each item. Identify outliers. If your past Sugar Cane flips returned 2% and the latest ones returned 0.5%, look for changes in price, fill rate or costs.</li>
                                        <li><strong>Histogram of margins:</strong> How often do you flip at 3% vs 5% vs 8%? Tighter histograms usually mean more consistent execution.</li>
                                        <li><strong>Time series by flip time:</strong> Are you flipping better in early morning or peak hours? When are spreads tightest?</li>
                                        <li><strong>Win rate:</strong> Percentage of flips above break-even after fees. Compare the win rate with the size of your losses.</li>
                                        <li><strong>Coins/hour by item:</strong> Compare lower-margin, high-volume items against slower high-margin items using actual throughput instead of guesses.</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="review-workflow" className="mt-4">
                                    <CardTitle as="h2" id="review-workflow">How should you review profit data after it is tracked?</CardTitle>

                                    <CardTitle as="h3">How do you run a daily or weekly review cycle?</CardTitle>
                                    <CardText>
                                        <strong>Every 3–7 days:</strong> run both profit summaries, then record the totals or export the underlying flips for comparison with the last checkpoint.
                                        <br />
                                        <strong>Questions to answer:</strong>
                                    </CardText>
                                    <ul>
                                        <li>What is my average margin? A 3–5% Bazaar or 15–25% Auction House target is an illustrative goal for a chosen strategy. Compare with your own costs and fill times.</li>
                                        <li>Am I flipping faster or slower? Fewer fills can mean tighter spreads or a saturated market.</li>
                                        <li>Which items drag ROI? If average margin drops below 2%, reconsider the route.</li>
                                        <li>Is coins/hour trending up or down? A drop larger than 20% is a reason to check whether market conditions or your trading time changed.</li>
                                    </ul>

                                    <CardTitle as="h3">How do you A/B test items with real data?</CardTitle>
                                    <CardText>
                                        <strong>Test:</strong> Flip item A for two days and item B for two days, then compare margin percentage, fill speed, coins per hour, and consistency.
                                    </CardText>
                                    <CardText>
                                        <strong>Use CSV:</strong> Filter by item, calculate the stats, and give more capital to the winner next week.
                                    </CardText>

                                    <CardTitle as="h3">How do you track seasonal or mayor-driven changes?</CardTitle>
                                    <CardText>
                                        <strong>Track:</strong> Profit before and after a mayor change, update, or event.
                                    </CardText>
                                    <ul>
                                        <li>Mayor perk changes can shift margins overnight.</li>
                                        <li>New item releases create both winners and unstable traps.</li>
                                        <li>Event demand spikes reward players who compare pre-event and mid-event data instead of relying on memory.</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="key-metrics" className="mt-4">
                                    <CardTitle as="h2" id="key-metrics">Which profit metrics matter most?</CardTitle>

                                    <CardTitle as="h3">Why is coins per hour the most important metric?</CardTitle>
                                    <CardText>
                                        <strong>Formula:</strong> Net profit on completed flips divided by active hours spent researching, buying and managing listings.
                                        <br />
                                        <strong>Illustrative ranges to compare against your own history:</strong>
                                    </CardText>
                                    <ul>
                                        <li>&lt;50k/hour: Check whether fees or slow fills are eroding returns.</li>
                                        <li>50k–150k/hour: An example starting baseline.</li>
                                        <li>150k–300k/hour: An example higher baseline.</li>
                                        <li>300k–500k/hour: An example target to compare against your time spent.</li>
                                        <li>&gt;500k/hour: Check whether one unusually profitable sale drove the result.</li>
                                    </ul>
                                    <CardText>
                                        <strong>Goal:</strong> Try for a 10–20% improvement as an example target and revise it after comparing several weeks.
                                    </CardText>

                                    <CardTitle as="h3">What does average margin really tell you?</CardTitle>
                                    <CardText>
                                        <strong>Formula:</strong> Average of net profit divided by buy price across all flips.
                                        <br />
                                        <strong>Illustrative ranges to compare against your own history:</strong>
                                    </CardText>
                                    <ul>
                                        <li>&lt;1.5% average: Little headroom if the exit price falls.</li>
                                        <li>1.5–2.5% average: An example of thin positive returns on completed trades.</li>
                                        <li>2.5–5% average: Balanced Bazaar flipping.</li>
                                        <li>5%+ average: High-margin items or Auction House routes.</li>
                                    </ul>

                                    <CardTitle as="h3">What win rate should you expect above break-even?</CardTitle>
                                    <CardText>
                                        <strong>Formula:</strong> Profitable flips divided by total flips, multiplied by 100.
                                        <br />
                                        <strong>Illustrative ranges to compare against your own history:</strong>
                                    </CardText>
                                    <ul>
                                        <li>&lt;70%: Too many losses. Your timing or item selection is off.</li>
                                        <li>70–85%: Acceptable but improvable.</li>
                                        <li>85–95%: Very good, especially for high-volume items.</li>
                                        <li>&gt;95%: Nearly perfect execution or cherry-picking easy flips that may be hard to scale.</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="mistakes" className="mt-4">
                                    <CardTitle as="h2" id="mistakes">What tracking mistakes reduce real profit?</CardTitle>
                                    <ul>
                                        <li><strong>Not accounting for fees:</strong> Gross margin is not net profit. Use the Bazaar fee and Auction House costs that apply to the transaction. If a tracker already deducted a fee, use its net value directly.</li>
                                        <li><strong>Mixing apples and oranges:</strong> Track Bazaar and AH separately first. Do not optimize a combined portfolio until you understand each route.</li>
                                        <li><strong>Ignoring outliers:</strong> One huge flip does not prove the whole strategy works. Watch medians and consistency, not only the mean.</li>
                                        <li><strong>Not tracking playtime:</strong> Coins/hour is meaningless without accurate time data. Keep an active-time log and record time in inventory separately.</li>
                                    </ul>
                                </section>

                                <section aria-labelledby="tracking-faq" className="mt-4">
                                    <CardTitle as="h2" id="tracking-faq">Which tracking questions come up most often?</CardTitle>
                                    <CardTitle as="h3">Is tracking playtime important?</CardTitle>
                                    <CardText>
                                        <strong>Critical.</strong> You could make 1M in 30 minutes or in 30 hours. Same profit, different coins per hour.
                                    </CardText>

                                    <CardTitle as="h3">How far back should I track?</CardTitle>
                                    <CardText>
                                        <strong>7–30 days minimum.</strong> One or two days is mostly noise, while 30 days gives you a real baseline. Seasonal events often justify 60+ days.
                                    </CardText>

                                    <CardTitle as="h3">Should I track every flip?</CardTitle>
                                    <CardText>
                                        <strong>Yes.</strong> Flip-level granularity is what reveals which items drag ROI. If you track manually, at least capture every day, but automatic tracking is far more reliable.
                                    </CardText>
                                </section>

                                <section aria-labelledby="related-guides" className="mt-4">
                                    <CardTitle as="h2" id="related-guides">Related guides and tools</CardTitle>
                                    <ul>
                                        <li><Link href="/guides/skyblock-flip-tracker">Skyblock Flip Tracker</Link> — public player flips, trade and lowball tracking, and Bazaar profit review</li>
                                        <li><Link href="/flips">Flipping Hub</Link> — list of all kinds of flipping tools</li>
                                        <li><Link href="/guides/how-to-flip">How to Flip</Link></li>
                                        <li><Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link></li>
                                        <li><Link href="/guides/how-to-find-best-items-to-flip">How to Find Best Items</Link></li>
                                    </ul>
                                    <Link href="/guides" passHref>
                                        Back to Guides
                                    </Link>
                                </section>
                            </article>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
