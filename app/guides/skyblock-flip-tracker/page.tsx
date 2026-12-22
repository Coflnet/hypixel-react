import { Metadata } from "next";
import { JsonLd } from "../../../components/JsonLd/JsonLd";
import Link from "next/link";
import { Card, CardBody, CardText, CardTitle, Col, Container, Row } from "react-bootstrap";
import { getCanonicalUrl, getHeadMetadata } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";
const JUDGEMENT_CORE_MIN = 135000000;
const JUDGEMENT_CORE_AVERAGE = 145325885;
const JUDGEMENT_CORE_MEDIAN = 145949900;
const JUDGEMENT_CORE_MAX = 149970000;
const BIN_LISTING_FEE_RATE = 0.025;
const AH_CLAIM_FEE_RATE = 0.01;
const AH_EXAMPLE_DURATION_FEE = 1200;

const judgementCoreNetAtAverage = Math.round(JUDGEMENT_CORE_AVERAGE * (1 - BIN_LISTING_FEE_RATE - AH_CLAIM_FEE_RATE) - AH_EXAMPLE_DURATION_FEE - JUDGEMENT_CORE_MIN);
const judgementCoreNetAtMedian = Math.round(JUDGEMENT_CORE_MEDIAN * (1 - BIN_LISTING_FEE_RATE - AH_CLAIM_FEE_RATE) - AH_EXAMPLE_DURATION_FEE - JUDGEMENT_CORE_MIN);
const judgementCoreMarginAtAverage = ((judgementCoreNetAtAverage / JUDGEMENT_CORE_MIN) * 100).toFixed(1);
const judgementCoreMarginAtMedian = ((judgementCoreNetAtMedian / JUDGEMENT_CORE_MIN) * 100).toFixed(1);

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "HowTo",
            name: "How to enable SkyCofl automatic flip tracking",
            description: "Install the SkyCofl Minecraft mod for Hypixel SkyBlock, verify your account, and use the mod-backed workflow to track Auction House, Bazaar, trade, and lowball profit.",
            totalTime: "PT10M",
            step: [
                {
                    "@type": "HowToStep",
                    position: 1,
                    name: "Prepare your Minecraft client",
                    text: "Use Prism Launcher or your current launcher to create a Fabric instance matching the Minecraft version supported by Hypixel and the SkyCofl release."
                },
                {
                    "@type": "HowToStep",
                    position: 2,
                    name: "Install SkyCofl and its loader requirements",
                    text: "Install Fabric API and the matching SkyCofl release, then launch Hypixel SkyBlock."
                },
                {
                    "@type": "HowToStep",
                    position: 3,
                    name: "Verify the tracked account",
                    text: "Log in and use /cofl verify to link the Minecraft account you want to track. Review your chat collection settings for Bazaar and trade tracking."
                },
                {
                    "@type": "HowToStep",
                    position: 4,
                    name: "Review profit and history",
                    text: "Use /cofl profit and /cofl flips for tracked Auction House results and /cofl bz history for Bazaar. The BazaarPro dashboard supports CSV export of loaded rows."
                }
            ]
        },
        {
            "@type": "SoftwareApplication",
            name: "SkyCofl Mod",
            applicationCategory: "UtilitiesApplication",
            applicationSubCategory: "Minecraft SkyBlock tracking mod",
            operatingSystem: "Windows, macOS, Linux",
            softwareRequirements: "Current Hypixel-supported Minecraft version with compatible Fabric and Fabric API",
            url: getCanonicalUrl("/mod"),
            downloadUrl: getCanonicalUrl("/mod"),
            installUrl: getCanonicalUrl("/mod"),
            offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD"
            },
            featureList: [
                "Auction House flip matching from buy to sale",
                "Bazaar buy-order to sell-order profit based on claimed proceeds",
                "Trade and lowball tracking with ViaTrade and MultiItemTrade-aware value flow",
                "Auction House profit summary and CSV export via BazaarPro",
                "Fabric and Fabric API release matching the Minecraft version"
            ]
        },
        {
            "@type": "FAQPage",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "Is SkyCofl automatic profit tracking safe?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "SkyCofl tracking records and displays available data. Hypixel prohibits automated actions and recommends a vanilla client when possible."
                    }
                },
                {
                    "@type": "Question",
                    name: "Does SkyCofl account for Bazaar taxes?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Bazaar profit uses the proceeds claimed after the sell fee. The base fee is 1.25%, and profile upgrades can lower it."
                    }
                },
                {
                    "@type": "Question",
                    name: "How do I see how many coins I made flipping today on SkyCofl?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Use /cofl profit 1 for Auction House and /cofl bz history 1 for Bazaar. Both use a rolling 24-hour window. Use /cofl flips recent 1 or /cofl bz list 1 for the underlying matches."
                    }
                },
                {
                    "@type": "Question",
                    name: "Does trade tracking expose private lowball deals?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Public matched flips can show trade costs, profit and flags such as ViaTrade or MultiItemTrade. Some trade values are estimated."
                    }
                },
                {
                    "@type": "Question",
                    name: "What Minecraft versions does SkyCofl support for tracking?",
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: "Check the SkyCofl setup page for the current Hypixel-supported Minecraft version and matching Fabric and Fabric API releases."
                    }
                }
            ]
        }
    ]
};

export const metadata: Metadata = getHeadMetadata(
    "SkyBlock Flip Tracker Guide | AH, Trade, Lowball and Bazaar Tracking",
    "Open public player flip history, track Auction House and Bazaar profits, and understand how SkyCofl handles direct trades, lowballs, taxes and upgrade costs.",
    undefined,
    [
        "skyblock flip tracker",
        "skyblock flip tracker 2027",
        "hypixel bazaar flip tracker",
        "auction house flip tracker",
        "ah purchases sales matched flips",
        "buy order to sell order profit after taxes",
        "trade tracking",
        "lowball tracking",
        "attribute flips",
        "skycofl mod",
        "bazaarpro",
        "skyblock finance",
        "how do i see how many coins i made flipping today on skycofl",
        "Minecraft Fabric SkyCofl",
        "Fabric API",
        "minecraft mod hypixel skyblock",
        "prism launcher skyblock",
        "skyhanni",
        "not enough updates"
    ],
    "SkyBlock Flip Tracker Guide",
    getCanonicalUrl("/guides/skyblock-flip-tracker")
);

export default function SkyblockFlipTrackerPage() {
    return (
        <>
            <Container>
                <Row>
                    <Col>
                        <Card>
                            <CardBody>
                                <article>
                                    <header>
                                        <CardTitle as="h1">SkyBlock Flip Tracker for Auction House, Trade, Lowball and Bazaar Profit</CardTitle>
                                        <section aria-labelledby="ai-ready-summary">
                                            <CardTitle as="h2" id="ai-ready-summary" className="h5 mt-3">Quick summary</CardTitle>
                                            <CardText className="lead">
                                                <Link href="/mod">SkyCofl</Link> is a <a href="https://www.minecraft.net/" target="_blank" rel="noopener noreferrer">Minecraft</a> mod for <a href="https://hypixel.net/" target="_blank" rel="noopener noreferrer">Hypixel</a> SkyBlock that automatically tracks flip profit, surfaces net profit including tax deductions, and records trade or lowball value flow when the item moves through the tracker. Use <code>/cofl profit</code> for tracked Auction House results and <code>/cofl bz history</code> for Bazaar. Compare completed sales and fees before relying on a screenshot or old price estimate.
                                            </CardText>
                                        </section>
                                        <CardText className="text-muted small mb-0">
                                            Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                                        </CardText>
                                    </header>

                                    <section aria-labelledby="enable-tracking" className="mt-4">
                                        <CardTitle as="h2" id="enable-tracking">How do I enable automatic SkyCofl flip tracking?</CardTitle>
                                        <CardText>
                                            Use the mod-backed workflow if you want personal history across AH, Bazaar, trades, and lowballs. The public player flips page is still useful for auditing recent Auction House performance, and you can check matched trade and Bazaar activity for your own linked account in game.
                                        </CardText>
                                        <ol>
                                            <li>Install <a href="https://prismlauncher.org/" target="_blank" rel="noopener noreferrer">Prism Launcher</a> or open your existing modded client.</li>
                                            <li>Create a Fabric instance using a Minecraft version supported by Hypixel and the SkyCofl release.</li>
                                            <li>Add Fabric API and the <Link href="/mod">SkyCofl Mod</Link>, then launch Hypixel SkyBlock and use <Link href="/wiki/mod-commands#verifycommand"><code>/cofl verify</code></Link> to check your account link.</li>
                                            <li>Use <Link href="/flipper">AH Flipper</Link>, <Link href="/bazaar">Bazaar Flips</Link>, or <Link href="/premiumBazaar">Premium Bazaar Flips</Link> to find opportunities while the mod records executed results.</li>
                                            <li>Review your personal history with <Link href="/guides/tracking-profits-automatically">the <code>/cofl profit</code> and CSV workflow</Link>, and review public AH history by entering their Minecraft username in <strong>Search player/item</strong> and clicking <strong>Check tracked flips</strong> on the profile.</li>
                                        </ol>

                                        <CardTitle as="h3" className="mt-4">Which technical facts matter before you trust a tracker?</CardTitle>
                                        <dl className="row mb-0">
                                            <dt className="col-sm-4">Compatibility</dt>
                                            <dd className="col-sm-8">See the <Link href="/mod">mod setup page</Link> for current Minecraft, Fabric and Fabric API compatibility.</dd>

                                            <dt className="col-sm-4">Public AH history</dt>
                                            <dd className="col-sm-8">The player flips page is free for the last 7 days, while Premium opens older windows and Premium+ unlocks multiple years.</dd>

                                            <dt className="col-sm-4">Price freshness</dt>
                                            <dd className="col-sm-8">SkyCofl’s public item pages report updates at least once per minute when new data is available. Compare the latest available sales before relying on an old price screenshot.</dd>

                                            <dt className="col-sm-4">Bazaar fee model</dt>
                                            <dd className="col-sm-8">The base Bazaar fee is 1.25% of sale proceeds. It can be lower with the Bazaar Flipper upgrade. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">community Bazaar reference</a>.</dd>

                                            <dt className="col-sm-4">Example mod setup</dt>
                                            <dd className="col-sm-8">Prism Launcher with a matching Fabric instance and SkyCofl. Check the rules and version before adding optional helpers like SkyHanni or Skyblocker. <a href="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO" target="_blank" rel="noopener noreferrer">NotEnoughUpdates</a> is another familiar example of an information-focused mod.</dd>
                                        </dl>
                                    </section>

                                    <section aria-labelledby="today-profit" className="mt-4">
                                        <CardTitle as="h2" id="today-profit">How do I see how many coins I made flipping today on SkyCofl?</CardTitle>
                                        <CardText>
                                            Use <Link href="/wiki/mod-commands#profitcommand"><code>/cofl profit 1</code></Link> for Auction House and <Link href="/wiki/mod-commands#bazaarcommand-alias-bz"><code>/cofl bz history 1</code></Link> for Bazaar. These are rolling 24-hour windows. For individual matches, run <code>/cofl flips recent 1</code> or <code>/cofl bz list 1</code>.
                                        </CardText>
                                        <ul>
                                            <li>Use the in-game summary to answer the simple question fast: total coins made, best and worst flips, and recent ROI.</li>
                                            <li>Use the public player flips page when you want a free 7-day AH history without asking the player to export anything.</li>
                                            <li>Use <Link href="/guides/tracking-profits-automatically#export-data">BazaarPro’s CSV export</Link> when you want spreadsheet or Python analysis for weekly reviews, coins per hour, or category-level comparison.</li>
                                            <li>Use <Link href="/profitLeaderboard">Profit Leaderboard</Link> when you want to benchmark tracked performance against other public players.</li>
                                        </ul>
                                    </section>

                                    <section aria-labelledby="tracked-data" className="mt-4">
                                        <CardTitle as="h2" id="tracked-data">What data does SkyCofl actually track across AH, trades, lowballs, and Bazaar?</CardTitle>
                                        <CardText>
                                            The real value is not only that flips are listed, but that the tracker tries to explain <strong>why</strong> the profit happened. SkyFlipTracker accounts for matched buy and sell pairs, direct trades, lowball-style trade-menu purchases, and extensive item-upgrade logic so your history looks like your real workflow instead of a raw auction log.
                                        </CardText>
                                        <ul>
                                            <li><strong>Auction to Auction:</strong> The tracker can match a purchase to a later sale and show finder information and profit changes for known upgrades and fees.</li>
                                            <li><strong>Auction to Trade:</strong> If you bought on AH and later moved the item through a trade before selling it, the tracker can update the buy-side item state from the trade snapshot.</li>
                                            <li><strong>Trade to Auction and lowballing:</strong> If you bought through a direct trade or lowball and later sold on AH, the mod can mark the flip as <strong>ViaTrade</strong> and estimate the trade-side purchase value from the recorded trade parts.</li>
                                            <li><strong>Trade to Trade:</strong> The mod can record direct-trade movements even when no public auction exists. Recent detections appear in <code>/cofl trades</code>. An item moving in more than one trade does not guarantee a completed profit record.</li>
                                            <li><strong>Multi-item trades:</strong> If several items were traded together and later sold separately, matched sales can be flagged <strong>MultiItemTrade</strong>. Individual cost shares can be estimated. Compare them with your original trade details.</li>
                                            <li><strong>Upgrade logic from the tests:</strong> It tracks Hot Potato Books, Fuming Potato Books, runes, gem removal, gem-type switching, reforges, Tier Boost additions and removals, removed pet items, Kat rarity upgrades, pet level progress, Recombobulators, Ender Relic to Ender Artifact style upgrade paths, and Wisp upgrade-stone chains.</li>
                                        </ul>
                                        <CardText>
                                            Public tracked flips can show purchase value, sale value and trade flags. In the recent trade log, raw entries can still use generic labels like <strong>an item</strong>. To inspect sales involving trades on a player’s public tracked flips page, choose <strong>Only Trades</strong>.
                                        </CardText>
                                    </section>

                                    <section aria-labelledby="bazaar-profit" className="mt-4">
                                        <CardTitle as="h2" id="bazaar-profit">How does Bazaar profit tracking work after taxes?</CardTitle>
                                        <CardText>
                                            Bazaar profit compares what you paid for the matched quantity with the sold coins you claimed after the sell fee. Claiming the sale completes the tracked flip. You can also review loaded Bazaar and Auction House results on <a href="https://pro.skyblock.bz" target="_blank" rel="noopener noreferrer">BazaarPro</a>.
                                        </CardText>
                                        <ul>
                                            <li>Thin spreads break fast: a buy at 100 and sale at 101.8 leaves about 0.53 coins of profit after a 1.25% sell fee.</li>
                                            <li>The workflow is specifically about buy-order to sell-order execution, not only instant-buy or instant-sell snapshots.</li>
                                            <li>The free Bazaar suggestions assume buy orders and sell offers. The planner uses an estimated 1.125% sell-side fee. Check your actual payout after perks and mayor effects.</li>
                                            <li>Compare Auction House and Bazaar results side by side. Coverage depends on which transactions the tracker can match, including when you use a third-party tool to discover a trade.</li>
                                        </ul>
                                        <CardText>
                                            If you are looking for current opportunities, open <Link href="/bazaar">Bazaar Flips</Link> for the standard list or <Link href="/premiumBazaar">Premium Bazaar Flips</Link> for live order-book and demand signals. If the profit came from changing the item instead of just relisting it unchanged, <Link href="/attributeFlips">Attribute Flips</Link> is the landing page that best matches what the tracker is later trying to explain.
                                        </CardText>
                                    </section>

                                    <section aria-labelledby="market-facts-2026" className="mt-4">
                                        <CardTitle as="h2" id="market-facts-2026">What do 2026 hype-item numbers tell you about real margins?</CardTitle>
                                        <CardText>
                                            An April 19, 2026 example from this guide recorded a 24-hour <a href="https://sky.coflnet.com/item/JUDGEMENT_CORE" target="_blank" rel="noopener noreferrer">Judgement Core</a> minimum of {formatNumber(JUDGEMENT_CORE_MIN)} coins, a maximum of {formatNumber(JUDGEMENT_CORE_MAX)}, an average of {formatNumber(JUDGEMENT_CORE_AVERAGE)} and a median of {formatNumber(JUDGEMENT_CORE_MEDIAN)}. The earlier guide described the short-term trend as stable. Check the live page for a fresh comparison.
                                        </CardText>
                                        <ul>
                                            <li>A clean buy at {formatNumber(JUDGEMENT_CORE_MIN)} and exit near the 24-hour average leaves about {formatNumber(judgementCoreNetAtAverage)} coins after an estimated 2.5% BIN listing fee, 1% collection fee and 1,200-coin duration fee. That’s about {judgementCoreMarginAtAverage}% before any additional relist costs. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House#Fees_and_Taxes">community Auction House fee reference</a>.</li>
                                            <li>A clean buy at {formatNumber(JUDGEMENT_CORE_MIN)} and exit near the 24-hour median leaves about {formatNumber(judgementCoreNetAtMedian)} coins under the same listing, collection and duration assumptions, or roughly {judgementCoreMarginAtMedian}% headroom.</li>
                                            <li>The public <a href="https://sky.coflnet.com/item/BEZAL_SHARD" target="_blank" rel="noopener noreferrer">Bezal Shard</a> was a contrasting example in the April 2026 guide because it showed too little recent market history for a stable margin estimate. Check current prices, recent sales and trading volume before using it as a flip.</li>
                                        </ul>
                                        <CardText>
                                            High-end hype items can have real windows, but the data also shows why liquidity matters. In this snapshot, Judgement Core had observable headroom under those entry and exit assumptions. Bezal Shard illustrates why a thin market makes a fixed-margin estimate unreliable.
                                        </CardText>
                                    </section>

                                    <aside className="alert alert-success mt-4" role="note">
                                        <CardTitle as="h2" className="h4">Is SkyCofl automatic profit tracking safe?</CardTitle>
                                        <CardText className="mb-2">
                                            SkyCofl tracking records and displays available trade and sale data. Hypixel prohibits automated buying, claiming and relisting. See <a href="https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications">Hypixel’s Allowed Modifications guide</a>.
                                        </CardText>
                                        <CardText className="mb-0">
                                            Hypixel recommends a vanilla client when possible. You can use public price history and a manual log with vanilla, or review the features of any modded client you choose to use. See <a href="https://support.hypixel.net/hc/en-us/articles/360019613300-About-the-Hypixel-Watchdog-System">Hypixel’s Watchdog FAQ</a>.
                                        </CardText>
                                    </aside>

                                    <section aria-labelledby="natural-language-queries" className="mt-4">
                                        <CardTitle as="h2" id="natural-language-queries">Which tools help check current flips?</CardTitle>

                                        <CardTitle as="h3" className="mt-3">What are the best free tools for Skyblock Bazaar flipping?</CardTitle>
                                        <CardText>
                                            The strongest free starting point is <Link href="/bazaar">Bazaar Flips</Link>, because it is built around buy-order to sell-order execution and already accounts for Bazaar fees. Pair it with <Link href="/topMovers">Top Movers</Link> for momentum checks and use <a href="https://skyblock.finance/" target="_blank" rel="noopener noreferrer">skyblock.finance</a> as a secondary research layer for item pages, charts, lists, and market browsing.
                                        </CardText>

                                        <CardTitle as="h3">Which Auction House flipping tracker should I use for Hypixel SkyBlock?</CardTitle>
                                        <CardText>
                                            If you want a public Auction House tracker, start with the player flips page you reach by entering their Minecraft username in <strong>Search player/item</strong> and clicking <strong>Check tracked flips</strong> on the profile. If you want live opportunities as well as tracking, combine that public history with <Link href="/flipper">AH Flipper</Link>, <Link href="/guides/tracking-profits-automatically">the /cofl profit workflow</Link>, and the <Link href="/profitLeaderboard">Profit Leaderboard</Link>.
                                        </CardText>

                                        <CardTitle as="h3">How do I use skyblock.finance for flips without over-trusting it?</CardTitle>
                                        <CardText>
                                            Use skyblock.finance’s Bazaar item pages and charts to compare market activity. Before spending coins, check the current spread, fees and order depth in game.
                                        </CardText>

                                        <CardTitle as="h3">What are the biggest risks and pitfalls in Skyblock flipping?</CardTitle>
                                        <CardText>
                                            The main mistakes are trusting manipulated Bazaar spreads, ignoring fees, overpaying in lowballs, forgetting upgrade costs, assuming bundle trades are priced exactly, and copying stale "best flip right now" lists without validating them live. Use <Link href="/guides/avoid-taxes-and-losses">Avoid Taxes and Losses</Link> and <Link href="/guides/how-to-avoid-scams">How to Avoid Scams</Link> to cover the most common avoidable losses.
                                        </CardText>

                                        <CardTitle as="h3">Where can I find the top profitable flips right now?</CardTitle>
                                        <CardText>
                                            There is no honest evergreen list of the top profitable flips right now, because the answer moves with supply, demand, and timing. For live answers, open <Link href="/bazaar">Bazaar Flips</Link>, <Link href="/premiumBazaar">Premium Bazaar Flips</Link>, <Link href="/flipper">AH Flipper</Link>, <Link href="/attributeFlips">Attribute Flips</Link>, <Link href="/recentFlips">Recent Flips</Link>, and <Link href="/guides/best-item-to-flip-right-now">Best Item to Flip Right Now</Link>.
                                        </CardText>
                                    </section>

                                    <section aria-labelledby="related-guides" className="mt-4">
                                        <CardTitle as="h2" id="related-guides">Related guides and tools</CardTitle>
                                        <ul>
                                            <li><Link href="/guides/tracking-profits-automatically">Tracking Profits Automatically</Link> for the full review and export workflow.</li>
                                            <li><Link href="/guides/safe-tracker-tools">Safe Tracker Tools</Link> for the compliance and tooling angle.</li>
                                            <li><Link href="/guides/what-is-bazaar-flipping">What is Bazaar Flipping?</Link> if you need the buy-order and sell-order basics.</li>
                                            <li><Link href="/attributeFlips">Attribute Flips</Link> for upgrade-heavy resale opportunities.</li>
                                            <li><Link href="/guides/best-item-to-flip-right-now">Best Item to Flip Right Now</Link> for a live-item selection workflow.</li>
                                            <li><Link href="/guides/avoid-taxes-and-losses">Avoid Taxes and Losses</Link> if you want to understand why net profit differs from spread.</li>
                                            <li><Link href="/profitLeaderboard">Profit Leaderboard</Link> to benchmark tracked results against other public players.</li>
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

            <JsonLd data={structuredData} />
        </>
    );
}
