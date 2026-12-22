import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2026-12-20";
const LAST_UPDATED_LABEL = "December 20, 2026";

export const metadata: Metadata = getHeadMetadata(
    "How to Avoid Hypixel SkyBlock Scams | Trading and Account Security",
    "Recognize item swaps, fake verification and risky prices. Learn how to report scams and recover your Minecraft account.",
    undefined,
    [],
    "How to Avoid Hypixel SkyBlock Scams",
    getCanonicalUrl('/guides/how-to-avoid-scams')
);

export default function HowToAvoidScamsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">How to Avoid Hypixel SkyBlock Scams</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                Scammers can use misleading listings, suspicious verification messages and urgent trade offers to take coins, items or accounts. Check the actual item and price before confirming. If you shared a sign-in code or ran a suspicious mod, <a href="#account-recovery">secure your account now</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Six scam and security risks to watch for</CardTitle>

                            <CardTitle as="h3">1. Market Manipulation (Item Price Inflation)</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> Someone buys up a thinly traded item and relists it at a higher price. For example, imagine an enchanted book that recently sold for 500K coins, with cheapest listings jumping to 2M after someone buys out the cheaper stock.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>A sudden spike on a thinly traded item, such as a 30% jump in 24 hours</li>
                                <li>Huge buy orders appearing overnight at above-market prices</li>
                                <li>An unfamiliar item appearing for the first time on <Link href="/topMovers">Top Movers</Link></li>
                                <li>A spread that is unusual for the item, such as a jump from 1–2% to 10%</li>
                            </ul>
                            <CardText>
                                <strong>Check the market.</strong> In the <Link href="/bazaar">Bazaar</Link>, compare recent prices, volume on both sides and the quantity available at each price. A spread above 5%, an unfamiliar Top Movers entry or trading below 100K coins a day are rough prompts to investigate. They can also reflect low liquidity, a patch or an event.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Compare expected proceeds after the sell fee with the cost of the whole order. Start small or skip the trade if recent volume and order depth cannot support your intended resale. A 2% spread and 500K coins of daily volume are illustrative screening thresholds. If the three-month average is 500K and current listings are at 2M, wait and check whether buyers are actually paying the higher price.
                            </CardText>

                            <CardTitle as="h3">2. Item Swapping / Fake Items (Auction House)</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> A seller can describe a valuable item in chat and list a cheaper lookalike. For example, someone could advertise a fully upgraded Shadow Assassin Chestplate and send a listing for one with similar styling but far fewer upgrades.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>A price far below recent sales for the exact item and upgrades, such as half the going price</li>
                                <li>Item has strange/suspicious lore text</li>
                                <li>Little seller history, which gives you less information to go on</li>
                                <li>Item name has subtle typos or strange spacing</li>
                                <li>Rarity or stats that differ from what the seller described</li>
                            </ul>
                            <CardText>
                                <strong>Protection.</strong> Inspect the actual listing before bidding. Check the exact name, lore, rarity, stats, enchantments and dungeon level where relevant. Use <strong>Search player/item</strong> to compare completed sales with the same upgrades. For an expensive trade, take a screenshot and ask someone you trust for a second opinion without sharing account information.
                            </CardText>

                            <CardTitle as="h3">3. Discord/Account Verification Scams (Phishing)</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> Someone impersonates a moderator or sets up a fake Discord verification process to obtain a password, sign-in or recovery code, approval, or permission to access your Microsoft account.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>An unexpected Discord verification, voting or giveaway link, including a message sent from a friend’s account</li>
                                <li>A server asks for your Minecraft username, then uses it to prompt you for a Microsoft code or approval</li>
                                <li>A link that resembles Discord but whose domain is misspelled</li>
                                <li>"Moderator" asks for email/password via DM</li>
                                <li>Unusual server invitation from unknown player</li>
                                <li>A website asking for your Minecraft email login credentials</li>
                            </ul>
                            <CardText>
                                <strong>Protection.</strong> Never share a Microsoft sign-in or recovery code, enter a sign-in code another person gave you or approve a sign-in you did not initiate. A genuine Microsoft sign-in page can still be part of a deceptive verification request. Open Microsoft’s account site yourself and contact a friend through a separate channel if their message looks out of character. See <a href="https://support.hypixel.net/hc/en-us/articles/360019538060-How-to-Keep-Your-Account-Secure-on-Hypixel">Hypixel’s account security guide</a>.
                            </CardText>

                            <CardTitle as="h3">4. Low-Volume Item Traps</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> Someone buying out a niche shard or rare material can leave higher asking prices visible even when few trades happen. For example, an item bought for 1M can be listed for 5M, then face new supply offered at 2M. A small number of sales tells you little about what a larger position can earn.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>Item has zero daily volume history</li>
                                <li>Only 1-2 sellers offering the item</li>
                                <li>Asking prices far above recent sales or comparable items</li>
                                <li>Item appears on Top Movers despite low volume</li>
                            </ul>
                            <CardText>
                                <strong>Protection.</strong> Check the <Link href="/bazaar">Bazaar</Link> volume and recent fills. Under 100K coins of daily trading or under 50 transactions a day are rough examples of when to take a closer look. What matters is whether the trades support the number of units you want to resell.
                            </CardText>

                            <CardTitle as="h3">5. Account takeovers</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> Someone who gains access through a reused password, phishing or a compromised site can sell your items or transfer your coins.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>Login from new device/location you don't recognize</li>
                                <li>Items suddenly missing from inventory</li>
                                <li>Coins transferred to unknown players</li>
                                <li>Email or password changed without your action</li>
                                <li>A Hypixel security alert or block you did not expect</li>
                            </ul>
                            <CardText><strong>Protection</strong></CardText>
                            <ul>
                                <li>Enable two-step verification on your Microsoft account.</li>
                                <li>Use a long, unique password. Sixteen or more characters is a practical starting point. A password manager can generate and store it.</li>
                                <li>Use separate passwords for Discord, email and gaming sites.</li>
                                <li>If someone already accessed your account, follow the <a href="#account-recovery">recovery steps below</a> and check for unfamiliar payments.</li>
                            </ul>

                            <CardTitle as="h3">6. "Too Good To Be True" Direct Trades</CardTitle>
                            <CardText>
                                <strong>How it works.</strong> An offer like 100M coins for an item worth 50M can pressure you to accept before you notice a last-second item swap. The same pressure can show up in a supposed fire sale or an offer to join a co-op in exchange for a reward.
                            </CardText>
                            <CardText><strong>What to watch for</strong></CardText>
                            <ul>
                                <li>They insist you move the deal to a private island or use a middleman you did not choose</li>
                                <li>Offer is "just for you" (creates false urgency)</li>
                                <li>Player claims they need coins "urgently" (emotional manipulation)</li>
                                <li>Item is something you can't easily verify value of</li>
                                <li>A new account you have no reason to trust is rushing you into a large trade</li>
                            </ul>
                            <CardText>
                                <strong>Protection.</strong> Use the Bazaar, Auction House or official trade menu. In the final trade window, hover over the item and check its exact name, quantity, rarity and upgrades, plus the coin amount. Recheck if the offer changes. Walk away from deposits, collateral or overbids for delivery later. Invite people to your co-op only if you trust them with shared island resources. See <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">Hypixel’s examples of trade scams</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Your 8-Point Safe Trading Checklist</CardTitle>
                            <CardText>
                                Run through these checks before committing coins or confirming a trade.
                            </CardText>
                            <Card className="bg-light p-3">
                                <CardText>
                                    <strong>Verify the item name.</strong> Check the exact spelling and compare it with completed sales.<br/>
                                    <strong>Check rarity and stats.</strong> Match the enchantments, upgrades and dungeon level you are paying for.<br/>
                                    <strong>Check the spread.</strong> Compare it with the item’s usual range and calculate your proceeds after fees.<br/>
                                    <strong>Review volume.</strong> Check whether buyers are trading enough to absorb your planned resale.<br/>
                                    <strong>Check price history.</strong> Look for a spike and see whether completed sales support it.<br/>
                                    <strong>Check seller history.</strong> Review comparable listings if available and verify the actual item independently.<br/>
                                    <strong>Pause if you are unsure.</strong> For an expensive trade, step away and check again the next day.<br/>
                                    <strong>Use official trading systems.</strong> Keep the agreed exchange within the Bazaar, Auction House or trade menu.
                                </CardText>
                            </Card>

                            <CardTitle as="h2" className="mt-4">Five traps that can catch flippers</CardTitle>

                            <CardTitle as="h3">1. A sudden low buy order</CardTitle>
                            <CardText>
                                A shallow order book can leave a low buy order at the top after better bids fill or are canceled. If you panic-sell at half the earlier price, the discount is real even if the price rebounds later.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Check recent fills and prices at several order sizes before selling. If the best bid suddenly drops, pause and recheck.
                            </CardText>

                            <CardTitle as="h3">2. Hype around an expensive item</CardTitle>
                            <CardText>
                                A player or influencer can promote an item as the next popular pick, driving up demand before holders sell. An 80% drop is an illustrative downside, with actual losses depending on the item, price and liquidity.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Avoid chasing a spike. Check completed sales again over the next three to seven days and look for a gameplay change or event that could explain the new demand.
                            </CardText>

                            <CardTitle as="h3">3. A lookalike in a new auction</CardTitle>
                            <CardText>
                                Someone may show you a valuable item or genuine listing, then send a new listing for a cheaper version. An outbid and a new listing are separate events. Inspect the item in the listing you are about to bid on.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Compare the actual auction item with recent sales and keep a screenshot of the listing for an expensive purchase. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Auction_House">community Auction House reference</a> for auction and bid mechanics.
                            </CardText>

                            <CardTitle as="h3">4. A guaranteed-profit offer</CardTitle>
                            <CardText>
                                Someone offers to give you 10M to flip if you promise to return 15M. An offer like this can be a pretext to ask for account access, collateral or a suspicious transfer.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Decline offers that require handing over credentials, coins or items to secure a promised return.
                            </CardText>

                            <CardTitle as="h3">5. A large buy order on a niche item</CardTitle>
                            <CardText>
                                You see a buy order for 1,000 units, buy inventory expecting to sell into it and then find the unfilled demand has disappeared. Once your sale fills, the buyer’s decision to claim the item is separate from collecting your sale proceeds.
                            </CardText>
                            <CardText>
                                <strong>Protection.</strong> Check recent fills and depth on both sides before buying in bulk. Verify completed sales in your own Manage Orders menu. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Bazaar">community Bazaar reference</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">Market Manipulation Detection Guide</CardTitle>
                            <CardText>
                                Use price and order history to decide whether you can resell at the price on screen.
                            </CardText>
                            <Card className="bg-light p-3">
                                <CardText>
                                    <strong>Step 1.</strong> Check the spread on the <Link href="/bazaar">Bazaar</Link> against its normal range.<br/>
                                    <strong>Step 2.</strong> Compare recent volume and order depth with the quantity you plan to sell.<br/>
                                    <strong>Step 3.</strong> Check <Link href="/topMovers">Top Movers</Link> for unusual moves and look for an update or event that explains them.<br/>
                                    <strong>Step 4.</strong> Check the 30-day chart against recent completed prices so one expensive listing does not set your exit price.<br/>
                                    <strong>Step 5.</strong> For craftable items, check <Link href="/crafts">Crafts</Link> for replacement cost. Cheap materials offer context about the price increase, but look for demand or recipe changes too.
                                </CardText>
                            </Card>

                            <CardTitle as="h2" className="mt-4">Protect your Microsoft account</CardTitle>
                            <CardText>
                                Secure your account before you need to recover it. See <a href="https://support.hypixel.net/hc/en-us/articles/36641400116498-Hypixel-SkyBlock-Security-Measures">Hypixel’s SkyBlock Security Measures</a> and the in-game <Link href="/guides/safety-squad-guide">Safety First quest</Link>.
                            </CardText>
                            <Card className="bg-light p-3">
                                <CardText>
                                    <strong>Set up account protection.</strong><br/>
                                    1. Enable two-step verification at <a href="https://account.microsoft.com/security">Microsoft Account Security</a>, preferably with an authenticator app, and keep recovery codes private.<br/>
                                    2. Use a long, unique password or passphrase.<br/>
                                    3. Check connected apps and devices and remove ones you do not recognize.<br/>
                                    4. Keep recovery contact information current.<br/>
                                    <br/>
                                    <strong>Review links and sign-in activity.</strong><br/>
                                    • Decline unexpected links in game or on Discord. Avoid mods attached to DMs, linked from giveaways or advertised as cracked releases.<br/>
                                    • Open Microsoft, Minecraft, Hypixel or the mod project’s published site yourself instead of following a login or download link someone sent you.<br/>
                                    • If Microsoft alerts you about an unfamiliar sign-in, open <a href="https://support.microsoft.com/en-us/accounts-billing/security/what-happens-if-there-s-an-unusual-sign-in-to-your-account">Recent activity</a> through your account and check the details.<br/>
                                    • If you confirm access you did not authorize, follow the <a href="#account-recovery">recovery steps</a>.<br/>
                                    • Use a password manager such as 1Password, Bitwarden or KeePass to keep passwords unique.
                                </CardText>
                            </Card>

                            <CardTitle as="h2" className="mt-4" id="account-recovery">If you shared a code, installed a suspicious file or got locked out</CardTitle>
                            <ol>
                                <li>If you ran a suspicious file, stop using that device to sign in. Use a device you trust to secure your account and follow <a href="https://support.microsoft.com/en-us/accounts-billing/manage/how-to-recover-a-hacked-or-compromised-microsoft-account">Microsoft's recovery instructions</a> for the affected device and account.</li>
                                <li>Change your password, review recent sign-ins and recovery details, and remove unfamiliar apps from <a href="https://account.live.com/consent/Manage">Microsoft's app permissions page</a>. Use <a href="https://support.microsoft.com/en-us/accounts-billing/manage/how-to-sign-out-of-your-microsoft-account-everywhere">Sign out everywhere</a> to end existing sessions. Microsoft says this can take up to 24 hours and handles Xbox console sign-outs separately.</li>
                                <li>If Hypixel blocked the account for suspicious activity, secure it first, then follow <a href="https://support.hypixel.net/hc/en-us/articles/23957902741394-How-to-Handle-Suspicious-Activity-Account-Blocks-and-Keep-Your-Account-Secure">Hypixel's account block appeal instructions</a>.</li>
                            </ol>

                            <CardTitle as="h2" className="mt-4">Report the scam where it happened</CardTitle>
                            <CardText>
                                On Hypixel, use <code>/report &lt;player&gt;</code>, choose Chat Abuse and select the chat where the deal was discussed.
                                For messages on an unrelated Discord server or another platform, report them on that service. Hypixel says lost items,
                                coins and profiles can't be reimbursed. See{" "}
                                <a href="https://support.hypixel.net/hc/en-us/articles/360019646359-How-to-Report-Rule-Breakers-on-Hypixel">reporting instructions</a>{" "}
                                and <a href="https://support.hypixel.net/hc/en-us/articles/360019584000-Hypixel-SkyBlock-Lost-Items">Hypixel's lost items policy</a>.
                            </CardText>

                            <CardTitle as="h2" className="mt-4">FAQ: Scams &amp; Safety</CardTitle>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: Is it safe to direct trade with guild members?</strong></CardText>
                                <CardText>Check the final item and coin amount even with guild members. Use item sales history to check the price first.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: Someone sent me a link to "verify my account." What do I do?</strong></CardText>
                                <CardText>Decline an unexpected request. If someone you know sent it, contact them separately. Keep Microsoft credentials, codes and approvals to yourself.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: How do I know if I'm being manipulated on price?</strong></CardText>
                                <CardText>Compare the current price with recent completed sales and the 30-day average. A jump to twice the recent average on a thin market is a reason to pause and see whether buyers are paying the new price.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: Can I get my coins back if I fall for a scam?</strong></CardText>
                                <CardText>Hypixel says lost items, coins and profiles cannot be reimbursed. Retain screenshots, names and timestamps for your records, report the scam, and secure your account if you shared credentials or codes.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q. How do reused passwords put my account at risk?</strong></CardText>
                                <CardText>Someone can try a password exposed in another service’s breach on your Microsoft account. Use a unique password and enable two-step verification to reduce that risk. <a href="https://www.microsoft.com/en-us/security/blog/2020/07/15/prevent-identity-attacks-azure-active-directory/">Microsoft’s 2020 report</a> estimated that multi-factor authentication could block over 99.9% of account compromise attacks in its Azure AD context. That figure does not measure SkyBlock scams. Keep sign-in codes private even with two-step verification enabled.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: If an item's spread is 20%, is it always a scam?</strong></CardText>
                                <CardText>Rare items can have wide spreads because they trade infrequently. For a common item, compare the current spread with recent prices, depth and volume before deciding whether the opportunity is tradable.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: Can I use your tracking tools to detect manipulation?</strong></CardText>
                                <CardText>Use the <Link href="/bazaar">Bazaar</Link> and <Link href="/topMovers">Top Movers</Link> to spot wide spreads or sudden price changes and investigate them against recent sales.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: What should I do if I see a scammer advertising fake items?</strong></CardText>
                                <CardText>Use <code>/report &lt;player&gt;</code> on Hypixel. Choose Chat Abuse and the relevant chat. Report messages on unrelated Discord servers or other services where they appeared.</CardText>
                            </Card>

                            <Card className="mb-3 p-3">
                                <CardText><strong>Q: Is flipping inherently risky compared to other money methods?</strong></CardText>
                                <CardText>Flipping exposes you to price changes, fees and unsold inventory. Track those costs, stick with items whose demand you can check, and use small orders if you are unsure.</CardText>
                            </Card>

                            <CardTitle as="h2" className="mt-4">Related Guides</CardTitle>
                            <CardText>
                                • <Link href="/guides/what-is-bazaar-flipping">What is Bazaar Flipping?</Link> – Flipping fundamentals<br/>
                                • <Link href="/guides/how-to-flip">How to Flip</Link> – Step-by-step trading process<br/>
                                • <Link href="/guides/avoid-taxes-and-losses">Avoid Taxes &amp; Losses</Link> – Minimize fees and mistakes<br/>
                                • <Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link> – Winning approach for consistency<br/>
                                • <Link href="/guides/safety-squad-guide">Safety First quest</Link> – In-game account security walkthrough with quiz answers<br/>
                            </CardText>

                            <Link href="/guides" className="btn btn-primary mt-4">
                                Back to Guides
                            </Link>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
