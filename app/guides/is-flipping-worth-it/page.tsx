import { Metadata } from "next";
import Link from "next/link";
import { Container, Card, CardBody, CardTitle, CardText, Col, Row, Table } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Is flipping worth your time? | Hypixel SkyBlock",
    "Compare realized flipping profit with measured money-making methods, time spent placing orders and the hours your coins stay tied up.",
    undefined,
    [],
    "Is flipping worth your time?",
    getCanonicalUrl("/guides/is-flipping-worth-it")
);

export default function IsFlippingWorthItPage() {
  return (
    <Container className="py-4">
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle as="h1">Is Bazaar Flipping Worth It?</CardTitle>
              <CardText className="text-muted small mb-0">
                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
              </CardText>
              <CardText>
                <strong>Flipping can be worth it if your orders fill while you do something else.</strong> If you constantly reprice them or need the coins for gear, a smaller position or an active method may serve you better. Start with one completed batch.
              </CardText>

              <ul>
                <li><Link href="/tasks/sugar-cane-farming">Sugar Cane farming</Link> averaged an estimated 17.93M coins/hour across 71 weighted hours on January 2, 2027.</li>
                <li><Link href="/tasks/zealot-hunting">Zealot hunting</Link> came to 8.81M/hour across 45 hours.</li>
                <li>For <Link href="/tasks/water-fishing">water fishing</Link>, check the task page for the current rate.</li>
                <li><Link href="/tasks/mithril-mining">Mithril mining</Link> came to 2.31M/hour across 717 hours.</li>
              </ul>

              <CardTitle as="h2" className="mt-4">Time one batch two ways</CardTitle>
              <CardText>
                  Suppose you spend 2M, collect 2.12M after all costs, and spend six minutes managing orders over two hours.
              </CardText>
              <ul>
                  <li><strong>Return on cost</strong> is 120,000 ÷ 2,000,000 = 6% for that batch.</li>
                  <li><strong>Per hour of attention</strong> you earned 120,000 ÷ 0.1 = 1.2M. This measures the value of the time you spent at the market.</li>
                  <li><strong>Per elapsed hour</strong> the same batch earned 120,000 ÷ 2 = 60,000. You could only reuse the full 2M after the last sale.</li>
              </ul>
              <CardText>
                  Count failed listings and losing trades. Record unsold items separately at their cost and check how much you would lose selling them immediately.
                  <Link href="/guides/skyblock-flip-tracker"> Flip history</Link> can help reconcile completed trades.
              </CardText>

              <CardTitle as="h2" className="mt-4">Compare with something you can actually do</CardTitle>
              <CardText>
                  The <Link href="/tasks/fig-foraging">Fig Foraging</Link> community estimate was 10.96M coins per hour across about 180 weighted hours
                  on December 8, 2026. On December 20 it was about 12.79M across 223 hours from 288 contributors.
                  These are two snapshots of SkyCofl’s player data. Changes in gear, samples and market prices all affect the result.
              </CardText>
              <CardText>
                  The <Link href="/tasks">task list</Link> estimates loot value. For Bazaar items with both prices available, the model normally blends
                  70% of the seven-day median sell-offer price with 30% of the current instant-sale price. It caps that estimate at twice the instant-sale price,
                  or 1.2 times for sack items. An instant sale can therefore pay less. Check the breakdown for costs already included.
              </CardText>
              <CardText>
                  Time your own session, subtract any remaining costs and compare the proceeds with the time spent managing flips.
                  If your normal activity earns 3M an hour, six minutes of it is worth about 300,000. Giving that up to earn 120,000 would cost you 180,000.
                  Placing the same orders during otherwise idle time changes the decision.
              </CardText>

              <CardTitle as="h2" className="mt-4">Compare the original planning estimates</CardTitle>
              <CardText>
                The April 2026 guide drew on forum posts, outcrocalculator.com and player reports. Its figures below are unverified scenarios, except the hourly rates for Farming, Zealots and Mithril, which use January 2, 2027 community samples. Capital amounts are example setups, and the ratings are subjective. Compare these with the January community samples above before buying gear.
              </CardText>

              <Card className="table-responsive">
                <Table striped bordered hover className="mb-0">
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Example coins/hour or day</th>
                      <th>Starting Capital</th>
                      <th>Time per Day</th>
                      <th>Barrier to Entry</th>
                      <th>Scalability</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Bazaar Flipping</strong></td>
                      <td>15–50M/hr*</td>
                      <td>1M</td>
                      <td>5–15 min</td>
                      <td>Very Low</td>
                      <td>Excellent</td>
                    </tr>
                    <tr>
                      <td><strong>Farming (Wheat and Sugar Cane)</strong></td>
                      <td>5–18M/hr</td>
                      <td>5M (gear)</td>
                      <td>30+ min</td>
                      <td>Medium</td>
                      <td>Good</td>
                    </tr>
                    <tr>
                      <td><strong>Slaying (Zealots)</strong></td>
                      <td>4–9M/hr</td>
                      <td>50M+ (gear)</td>
                      <td>60 min</td>
                      <td>High</td>
                      <td>Fair</td>
                    </tr>
                    <tr>
                      <td><strong>Dungeons (Mid-tier)</strong></td>
                      <td>10–20M/hr</td>
                      <td>100M+ (gear + mats)</td>
                      <td>30–60 min</td>
                      <td>Very High</td>
                      <td>Fair</td>
                    </tr>
                    <tr>
                      <td><strong>Fishing</strong></td>
                      <td>5–10M/hr</td>
                      <td>5M (rod)</td>
                      <td>60+ min</td>
                      <td>Low</td>
                      <td>Poor</td>
                    </tr>
                    <tr>
                      <td><strong>Mining (Mithril)</strong></td>
                      <td>~2.3M/hr</td>
                      <td>1M</td>
                      <td>30+ min</td>
                      <td>Low</td>
                      <td>Poor</td>
                    </tr>
                    <tr>
                      <td><strong>Alchemy</strong></td>
                      <td>2–8M/hr</td>
                      <td>20M (ingredients)</td>
                      <td>30–60 min</td>
                      <td>Medium</td>
                      <td>Fair</td>
                    </tr>
                    <tr>
                      <td><strong>Minions (Passive)</strong></td>
                      <td>1–5M/day passive</td>
                      <td>500M+ (setup)</td>
                      <td>Collection visits</td>
                      <td>Very High</td>
                      <td>Excellent (passive)</td>
                    </tr>
                  </tbody>
                </Table>
              </Card>

              <CardText className="mt-3">
                *The earlier examples assumed 15–25M per active hour for 5–10 minutes a day or 5–10M a week for less frequent visits. At 15M per active hour, five minutes a day would give 8.75M a week if all seven batches sold. Include the time spent checking stalled orders.
              </CardText>

              <CardTitle as="h2" className="mt-4">When flipping fits your play style</CardTitle>

              <CardTitle as="h3">1. Return on your starting capital</CardTitle>
              <CardText>
                Try the original 1M starting budget on the <Link href="/bazaar">Bazaar</Link>. Suppose you earn 10% net once a day, reinvest every coin and take no losses.
              </CardText>
              <Card className="bg-light p-3 mb-3">
                <CardText>
                  <strong>Day 1</strong> — 1M → 1.1M, assuming a six-hour hold.<br/>
                  <strong>Days 2–3</strong> — 1.1M → 1.21M → 1.331M. Review your trades with <code>/cofl bz history</code>.<br/>
                  <strong>Week 1</strong> — 1M × 1.1⁷ ≈ 1.95M.<br/>
                  <strong>Week 4</strong> — 1M × 1.1²⁸ ≈ 14.42M.<br/>
                  <br/>
                  That would be a 1,342% return. Reaching the old 50–100M target from 1M in four weeks would require about 15–18% net every day. For comparison, farming for 30 minutes a day gives you 14 hours to earn the same coins.
                </CardText>
              </Card>

              <CardTitle as="h3">2. Active time and waiting time</CardTitle>
              <CardText>
                Try budgeting 5–15 minutes a day to manage orders and see how many you can monitor.
              </CardText>
              <ul>
                <li>Track your orders in Manage Orders and check the current spread on <Link href="/bazaar">Bazaar Flips</Link>.</li>
                <li>Use <Link href="/premiumBazaar">Premium Bazaar Flips</Link> for estimates. Review and place each order yourself.</li>
                <li>Flipping rewards price research and patience. Farming and combat require more continuous input.</li>
                <li><strong>Passive mode:</strong> Place bids/offers, let orders execute while you're offline, collect profits later</li>
              </ul>

              <CardTitle as="h3">3. How far you can scale</CardTitle>
              <CardText>
                The 10% rule is a possible entry filter. Check the depth on both sides before assuming a 10% return will hold on a larger order. As with farming speed or mob spawn rates, there are limits. More coins cannot create more buyers.
              </CardText>

              <CardTitle as="h3">4. Getting started</CardTitle>
              <CardText>
                Start with literally nothing:
              </CardText>
              <ul>
                <li>Farm for two hours at an example 500k/hour to earn 1M, or <Link href="/guides/how-to-start-flipping-with-no-money">start with less</Link>.</li>
                <li>Use <Link href="/bazaar">Bazaar</Link> tools to identify 1–2% margins after tax</li>
                <li>Start with a small order once you have Bazaar access at SkyBlock Level 7.</li>
              </ul>
              <CardText>
                Compare this with a 50M combat set, a 100M dungeon setup and its Catacombs requirements, or late-game farming armor. If you already own the gear, compare what you can earn using it today.
              </CardText>

              <CardTitle as="h3">5. Market risks and Hypixel rules</CardTitle>
              <CardText>
                Use the in-game markets and read the <a href="https://support.hypixel.net/hc/en-us/articles/4508088842898-Hypixel-SkyBlock-Rules">SkyBlock Rules</a>. There is no reliable ban probability for the following activities.
              </CardText>
              <ul>
                <li><Link href="/guides/buying-skyblock-coins">Third-party coin purchases</Link> can lead to bans or profile wipes.</li>
                <li><Link href="/guides/automating-flips">Macros and bots</Link> that play for you break the rules.</li>
                <li>With manual flipping, you can still lose coins to a price drop, a thin order book or a scam.</li>
              </ul>

              <CardTitle as="h2" className="mt-4">Practice with hypothetical prices and returns</CardTitle>

              <CardTitle as="h3">Example 1: Rotten Flesh Flipping (Beginner)</CardTitle>
              <CardText>
                <strong>Setup:</strong> 500k capital<br/>
                <strong>Item:</strong> Enchanted Rotten Flesh (check current volume before buying)<br/>
                <strong>Buy at:</strong> 488 coins each<br/>
                <strong>Sell at:</strong> 661 coins each<br/>
                <strong>Profit per unit</strong> — 173 gross, about 164.74 after 1.25% sale tax.<br/>
                <br/>
                <strong>Execution</strong> — Buy 820 Enchanted Rotten Flesh for 400,160. If all sell six hours later for 542,020 gross, you collect 535,244.75 after tax, earning 135,084.75.<br/>
                <br/>
                <strong>Stress test</strong> — At only 40k net per batch, three or four complete batches a day give 120–160k per day, 840k–1.12M per week or 3.6–4.8M in 30 days. Four six-hour cycles leave no room for delays.
              </CardText>

              <CardTitle as="h3">Example 2: Sugar Cane Flipping (Intermediate)</CardTitle>
              <CardText>
                <strong>Setup:</strong> 2M capital<br/>
                <strong>Item:</strong> Sugar Cane (assume a 4.6% return after fees)<br/>
                <strong>Volume</strong> — A 500k order at that return earns 23k. Check whether enough units sell to repeat it five times a day.<br/>
                <strong>Daily profit:</strong> 23k–50k per flip × 5 flips/day = 115k–250k/day<br/>
                <br/>
                At those rates, 2M grows to 5.45–9.5M over 30 days before any extra reinvestment. Time a ten-minute visit to see if you can actually manage five trades.
              </CardText>

              <CardTitle as="h3">Example 3: Advanced Flipping (Craft Flips)</CardTitle>
              <CardText>
                Using <Link href="/crafts">Crafts</Link> tool to identify profitable craft recipes:<br/>
                <strong>Setup:</strong> 5M capital<br/>
                <strong>Flips:</strong> Mix of Bazaar + craft opportunities<br/>
                <strong>Target return on cost:</strong> 15–30%<br/>
                <strong>Daily profit target:</strong> 2–5M coins<br/>
                <br/>
                To reach 100M from 5M in 30 days, you need 3.17M net per day on average. One 5M batch at 30% returns 1.5M. Check whether you can sell enough batches in your planned 20 minutes of daily trading.
              </CardText>

              <CardTitle as="h2" className="mt-4">How Much Is 1M Coins Worth (In Hours of Work)?</CardTitle>
              <CardText>Divide 1M by the hourly rate. The Farming, Zealots and Mithril rows use January 2, 2027 community rates. The other rows are round numbers for practice. Substitute the current rate for your own gear and route.</CardText>
              <Table striped bordered>
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Hours to Earn 1M</th>
                    <th>Coins/Hour</th>
                    <th>Effort Level</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Flipping (Active)</td>
                    <td>0.05–0.1 hours</td>
                    <td>10–20M/hr</td>
                    <td>Very Low</td>
                  </tr>
                  <tr>
                    <td>Farming (Wheat and Sugar Cane)</td>
                    <td>0.06–0.2 hours</td>
                    <td>5–18M/hr</td>
                    <td>High</td>
                  </tr>
                  <tr>
                    <td>Slaying (Zealots)</td>
                    <td>0.11–0.25 hours</td>
                    <td>4–9M/hr</td>
                    <td>High (Skill Required)</td>
                  </tr>
                  <tr>
                    <td>Fishing</td>
                    <td>0.1–0.2 hours</td>
                    <td>5–10M/hr</td>
                    <td>Medium (active catches)</td>
                  </tr>
                  <tr>
                    <td>Mining (Mithril)</td>
                    <td>~0.4 hours</td>
                    <td>~2.3M/hr</td>
                    <td>High (Grinding)</td>
                  </tr>
                </tbody>
              </Table>

              <CardText className="mt-3">
                At the January 2 community rates, 1M takes about 3 minutes of Sugar Cane farming or 12 minutes of Wheat farming with the gear those players use. Include the wait for orders if you compare that with flipping.
              </CardText>

              <CardTitle as="h2" className="mt-4">How Long Is 10 SkyBlock Minutes?</CardTitle>
              <CardText>
                <strong>Ten in-game minutes take about 8.3 real seconds.</strong> One <a href="https://hypixelskyblock.minecraft.wiki/w/Tutorial:Foraging_Guide">SkyBlock day</a> takes 20 real minutes.
              </CardText>
              <CardText>
                For 30 in-game minutes, multiply 1,200 seconds by 30 ÷ 1,440 to get 25 seconds. The session lengths and hourly estimates in this guide use real time.
              </CardText>

              <CardTitle as="h2" className="mt-4">FAQ: Is Flipping Worth It?</CardTitle>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Is flipping better than farming?</strong></CardText>
                <CardText>A: Compare a 5-minute trading visit with what you could farm in those five minutes. If orders can fill during your next 30-minute farming session, you may be able to do both.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Is flipping better than slaying?</strong></CardText>
                <CardText>A: Slaying rewards combat gear and skill and can give valuable drops. Compare several sessions, including dry runs, with the time spent placing orders and collecting coins.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: How much time does flipping take per day?</strong></CardText>
                <CardText>A: Start with 5–15 minutes a day. To earn 20–50M a week in 15 minutes a day you would need about 11.4–28.6M per active hour. Check completed trades before counting on that.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Can I start flipping with no money?</strong></CardText>
                <CardText>A: Yes. Farm or gather first. You can place a small order well before reaching 1M once the Bazaar is unlocked.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Is flipping risky?</strong></CardText>
                <CardText>A: Yes. Even high-volume items can crash. Inspect bids and offers near your exit price, especially when the spread has just widened.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Will I get bored flipping the same items?</strong></CardText>
                <CardText>A: Not really. Flipping is decision-making, not grinding. You choose new items daily, analyze market trends, optimize strategies. It's like a strategy game. And after reaching goals (100M, 1B), many players transition to dungeons/slaying anyway.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: How does flipping compare to minions?</strong></CardText>
                <CardText>A: Minions keep producing while you are away until storage fills or a hopper sells the excess. A 500M setup generating 1–5M a day after costs would need 100–500 days to pay back. Compare <Link href="/guides/optimal-minion-setups">cheaper setups</Link> before you commit.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: What if I don't have time to flip daily?</strong></CardText>
                <CardText>A: Set passive orders on <Link href="/bazaar">Bazaar</Link>. Place buy/sell orders, let them execute while offline, collect profits 2–3x per day. Requires ~5 min when you log on. Also use <Link href="/topMovers">Top Movers</Link> to find today's best opportunities without logging in.</CardText>
              </Card>

              <Card className="mb-3 p-3">
                <CardText><strong>Q: Does profit scale infinitely?</strong></CardText>
                <CardText>A: No. Moving from 1M to 10M or 100M exposes you to more orders at worse prices. Increase quantity a little at a time and check how much of each batch actually sells.</CardText>
              </Card>

              <CardTitle as="h2" className="mt-4">The Bottom Line</CardTitle>
              <CardText>
                Flipping is worth trying if you enjoy comparing prices and can afford to wait. Try farming for steady sessions or slaying for combat progression. Keep the mix that pays well for your time and helps you reach your next unlock.
              </CardText>

              <CardTitle as="h2" className="mt-4">When to switch</CardTitle>
              <ul>
                  <li>If most of your coins sit in unsold stock, test smaller batches or a more frequently traded item.</li>
                  <li>If you need skill XP, collections or gear unlocks, compare <Link href="/guides/money-making-methods-by-stage">methods for your stage</Link> before buying inventory.</li>
                  <li>If several batches sell without constant repricing, <Link href="/guides/making-a-lot-of-money-with-flipping">test a larger order</Link> and measure it again.</li>
              </ul>

              <CardTitle as="h2" className="mt-4">Related Guides</CardTitle>
              <CardText>
                • <Link href="/guides/how-to-flip">How to Flip</Link> – Step-by-step flipping guide<br/>
                • <Link href="/guides/best-flipping-strategy">Best Flipping Strategy</Link> – Winning long-term approach<br/>
                • <Link href="/guides/starter-items-under-10m">Starter Items Under 10M</Link> – Beginner-friendly flips<br/>
                • <Link href="/guides/money-making-methods">Money Making Methods</Link> – Comprehensive comparison with ROI<br/>
                • <Link href="/guides/largest-bazaar-margins">Largest Bazaar Margins</Link> – Find high-profit items<br/>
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
