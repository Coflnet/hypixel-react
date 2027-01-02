import { Metadata } from "next";
import Link from "next/link";
import { Card, CardBody, CardTitle, CardText, Col, Container, Row } from "react-bootstrap";
import { getHeadMetadata, getCanonicalUrl } from "../../../utils/SSRUtils";

const LAST_UPDATED_ISO = "2027-01-02";
const LAST_UPDATED_LABEL = "January 2, 2027";

export const metadata: Metadata = getHeadMetadata(
    "Optimal Minion Setups for Maximum Passive Income | Complete ROI Guide",
    "Compare minion types, fuel, upgrades, storage, and break-even using current Hypixel SkyBlock prices and your collection schedule.",
    undefined,
    [],
    "Optimal Minion Setups for Passive Income",
    getCanonicalUrl('/guides/optimal-minion-setups')
);

export default function OptimalMinionSetupsPage() {
    return (
        <Container>
            <Row>
                <Col>
                    <Card>
                        <CardBody>
                            <CardTitle as="h1">Optimal Minion Setups for Maximum Passive Income</CardTitle>
                            <CardText className="text-muted small mb-0">
                                Last updated <time dateTime={LAST_UPDATED_ISO}>{LAST_UPDATED_LABEL}</time>
                            </CardText>
                            <CardText>
                                <strong>Minions are a source of passive income.</strong> They produce materials while you are offline. Use the <Link href="/minions">Minion Calculator</Link> to compare setups with your budget and collection schedule, then work out the cost of fuel and upgrades before expanding.
                            </CardText>
                            <CardText>
                                Just starting out? Follow the <Link href="/guides/minions">Minion Guide</Link> to upgrade your first Cobblestone Minion and unlock more slots.
                            </CardText>
                            <CardText>
                                <strong>Plan for break-even.</strong> Some setups take weeks or months to pay back after accounting for fuel and fees. Keep your early upgrades small until you know what your setup produces.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Minion ROI: When Do Minions Pay For Themselves?</CardTitle>
                            <CardText>
                                A setup costing 50M that nets 1M coins per day after fuel and selling fees breaks even in 50 days. For an upgrade, divide its extra cost by the extra net income it adds. An upgrade costing 2M that raises profit from 40k to 65k per day adds 25k per day and takes 80 days to pay back.
                            </CardText>
                            <div style={{ overflowX: "auto", marginBottom: "20px" }}>
                                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                    <thead>
                                        <tr style={{ backgroundColor: "#f0f0f0", borderBottom: "2px solid #333" }}>
                                            <th style={{ padding: "10px", textAlign: "left", borderRight: "1px solid #ddd" }}><strong>Illustrative island setup (Tier 11 minions)</strong></th>
                                            <th style={{ padding: "10px", textAlign: "left", borderRight: "1px solid #ddd" }}><strong>Assumed Net Income per Day</strong></th>
                                            <th style={{ padding: "10px", textAlign: "left", borderRight: "1px solid #ddd" }}><strong>Assumed Setup Cost</strong></th>
                                            <th style={{ padding: "10px", textAlign: "left" }}><strong>Break-Even (days)</strong></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr style={{ borderBottom: "1px solid #ddd" }}>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>Snow (with Diamond Spreading)</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>1.5M–2.5M</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>20M–50M</td>
                                            <td style={{ padding: "10px" }}>8–34 days</td>
                                        </tr>
                                        <tr style={{ borderBottom: "1px solid #ddd", backgroundColor: "#f9f9f9" }}>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>Clay (with Diamond Spreading)</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>1.2M–2M</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>15M–40M</td>
                                            <td style={{ padding: "10px" }}>8–34 days</td>
                                        </tr>
                                        <tr style={{ borderBottom: "1px solid #ddd" }}>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>Nether Quartz</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>1M–1.8M</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>25M–60M</td>
                                            <td style={{ padding: "10px" }}>14–60 days</td>
                                        </tr>
                                        <tr style={{ borderBottom: "1px solid #ddd", backgroundColor: "#f9f9f9" }}>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>Glowstone</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>800K–1.5M</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>20M–50M</td>
                                            <td style={{ padding: "10px" }}>14–63 days</td>
                                        </tr>
                                        <tr style={{ borderBottom: "1px solid #ddd" }}>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>Revenant (endgame)</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>2M–5M</td>
                                            <td style={{ padding: "10px", borderRight: "1px solid #ddd" }}>100M–200M</td>
                                            <td style={{ padding: "10px" }}>20–100 days</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <CardText style={{ fontSize: "0.9em", color: "#666" }}>
                                <strong>Note:</strong> The table uses hypothetical whole-island income and setup costs to show how payback changes. Divide each end of the cost range by the opposite end of the income range. Use the <Link href="/minions">Minion Calculator</Link> and <Link href="/bazaar">SkyCofl Bazaar</Link> for your own figures.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Tier Progression: Start Small, Scale Up</CardTitle>
                            <CardText>
                                <strong>Start small and scale as profits compound.</strong> Craft missing minion types and tiers to unlock slots and check progress with <code>/craftedminions</code>. Use this as a sample timeline and move faster or slower depending on your budget and slots. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Minions#Minion_Slots">minion slot mechanics</a>.
                            </CardText>
                            <ul>
                                <li><strong>Week 1–2 (1–2 Tier 1 minions):</strong> Set a small starting budget, such as 100K–500K, and build initial passive income.</li>
                                <li><strong>Week 2–4 (Upgrade to Tier 5–6):</strong> Compare the net return from fueling existing minions with adding another minion.</li>
                                <li><strong>Week 4–8 (Tier 8–9, add a 2nd minion):</strong> Add a second optimized minion if the extra slot and setup pay back.</li>
                                <li><strong>Month 2–3 (Multiple Tier 11 minions):</strong> Reinvest in 3–5 optimized minions if the returns support it.</li>
                                <li><strong>Month 3–6 (Full farm scaling):</strong> Scale to 10–20+ minions if you have the slots and a collection schedule that works.</li>
                            </ul>
                            <CardText>
                                The key: <strong>Compounding.</strong> Every coin from your first minion gets reinvested into upgrading it or buying the next one. Compare each new purchase with keeping the coins for other upgrades.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Choosing the Right Minion Type</CardTitle>

                            <CardTitle as="h4">🏆 Simple Setups: Snow & Clay</CardTitle>
                            <CardText>
                                <strong>Why:</strong> These are straightforward collection setups with drops that you can sell for fixed NPC prices or compare on the Bazaar. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Snow_Minion">Snow Minion</a> and <a href="https://hypixelskyblock.minecraft.wiki/w/Clay_Minion">Clay Minion</a> output tables.
                            </CardText>
                            <CardText>
                                <strong>Why Snow over Clay:</strong> A Snow Minion with Diamond Spreading adds diamonds alongside snow. Compare the value of both drops and the setup price with Clay before choosing.
                            </CardText>
                            <CardText>
                                <strong>Example setup:</strong> Tier 11 Snow Minion + Enchanted Lava Bucket fuel + Super Compactor 3000 + Diamond Spreading.
                                The wiki estimates around 60,000 coins per day for one minion in this setup. Price both drops and check how much your
                                minion stores between collections. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Snow_Minion#Tips">Snow Minion setup example</a>.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">💰 High Risk/High Reward: Mining Minions</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Mining minions can outperform other types when their products are in demand, but prices for mined materials can move. When prices spike, you earn significantly more. When they crash, income drops.
                            </CardText>
                            <CardText>
                                <strong>Best types:</strong> Nether Quartz and Glowstone are candidates to price out when you have their collection recipes. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Minions#List_of_Minions">minion list</a>.
                            </CardText>
                            <CardText>
                                <strong>Best setup:</strong> Nether Quartz Tier 11 + Enchanted Lava Bucket + Super Compactor 3000. Compare the Bazaar value of the compacted products and their raw equivalents.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🎯 Endgame: Slayer Minions (Revenant/Tarantula)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Revenant minions generate Rotten Flesh and may add Diamonds. Tarantula minions generate String and may add Spider Eyes and Iron Ingots. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Revenant_Minion">Revenant</a> and <a href="https://hypixelskyblock.minecraft.wiki/w/Tarantula_Minion">Tarantula</a> drop tables.
                            </CardText>
                            <CardText>
                                <strong>Warning:</strong> Price the slayer materials, upgrades and fuel before investing. Test one minion before scaling an expensive setup.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Fuel Strategy: Maximize Speed vs. Cost</CardTitle>

                            <CardTitle as="h4">💧 Enchanted Lava Bucket (Recommended for most players)</CardTitle>
                            <CardText>
                                <strong>Cost:</strong> One-time purchase. The December 5 Bazaar snapshot showed about 95k to buy instantly.
                                Check <Link href="/item/ENCHANTED_LAVA_BUCKET">current pricing</Link>.
                            </CardText>
                            <CardText>
                                <strong>Benefit:</strong> 25% permanent speed boost. Payback depends on the extra output and what it sells for.
                            </CardText>
                            <CardText>
                                <strong>Why it's best:</strong> It has no recurring fuel cost. Compare it with other permanent fuel and your current setup.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">⚡ Catalysts (For power users)</CardTitle>
                            <CardText>
                                <strong>Cost:</strong> Check the current cost per hour for a Catalyst or Hyper Catalyst.
                            </CardText>
                            <CardText>
                                <strong>Benefit:</strong> A Catalyst triples resource output for three hours. A Hyper Catalyst quadruples it for six hours.
                                See the <a href="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO/blob/e3038321d99ed2e2f9c75c66dad017a7092b4c22/items/CATALYST.json">Catalyst item lore</a> and{' '}
                                <a href="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO/blob/e3038321d99ed2e2f9c75c66dad017a7092b4c22/items/HYPER_CATALYST.json">Hyper Catalyst item lore</a>.
                            </CardText>
                            <CardText>
                                <strong>Best use:</strong> Use them when the extra output is worth more than the fuel and you have enough storage or will collect in time.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">🦷 Foul Flesh & Hamster Wheels (Timed options)</CardTitle>
                            <CardText>
                                <strong>Cost:</strong> Compare current prices per hour with permanent fuels.
                            </CardText>
                            <CardText>
                                <strong>Benefit:</strong> Foul Flesh gives +90% speed for five hours. A Hamster Wheel gives +50% for 24 hours. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Minion_Fuel">minion fuel table</a>.
                            </CardText>
                            <CardText>
                                <strong>When to use:</strong> Use timed fuel when the extra drops cover the refill cost. A minion has one fuel slot, so compare timed fuels against a permanent bucket.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Essential Upgrades (Choose for Your Setup)</CardTitle>

                            <CardTitle as="h4">1️⃣ Super Compactor 3000 (For Manual Collection)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Automatically compacts compatible items into enchanted forms. A Snow Minion can store Enchanted Snow Blocks instead of loose Snowballs, freeing space for production between collections.
                            </CardText>
                            <CardText>
                                <strong>Cost:</strong> The January 2 Bazaar snapshot showed about 180k to buy instantly.
                                Check <Link href="/item/SUPER_COMPACTOR_3000">current pricing</Link>.
                            </CardText>
                            <CardText>
                                <strong>ROI:</strong> Compare any extra sale value and the production time you gain from needing to collect less often. Check whether a second enchanted form sells for less per raw item.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">2️⃣ Diamond Spreading (Extra Drops)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Generates diamonds alongside the minion's primary resource. You can compare the current Bazaar price with the fixed NPC price.
                            </CardText>
                            <CardText>
                                <strong>Best on:</strong> Snow and Clay are examples to compare. Count the diamonds and price out the next-best use of that upgrade slot.
                            </CardText>
                            <CardText>
                                <strong>Cost:</strong> Check the <Link href="/item/DIAMOND_SPREADING">current price</Link>.
                            </CardText>
                            <CardText>
                                <strong>ROI:</strong> Depends on the minion’s output, the value of diamonds, and the opportunity cost of using an upgrade slot.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">3️⃣ Minion Expanders (Range and Speed)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Extends working range by one block and adds 5% minion speed. Attach Minion Storage to increase storage capacity.
                            </CardText>
                            <CardText>
                                <strong>Cost:</strong> Check the <Link href="/item/MINION_EXPANDER">current price</Link>. The speed boost works even if you do not clear the additional space.
                            </CardText>
                            <CardText>
                                <strong>When to buy:</strong> When the extra speed or range is worth using one of your upgrade slots.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">4️⃣ Flycatcher (Higher Speed)</CardTitle>
                            <CardText>
                                <strong>Why:</strong> Adds 20% minion speed.
                            </CardText>
                            <CardText>
                                <strong>Cost:</strong> The December 17 snapshot showed about 22.9M to buy instantly.
                                Check the <Link href="/item/FLYCATCHER_UPGRADE">current price</Link>.
                            </CardText>
                            <CardText>
                                <strong>When to buy:</strong> Compare its incremental payback with a cheaper upgrade such as a Minion Expander. See the <a href="https://hypixelskyblock.minecraft.wiki/w/Minion_Upgrades">minion upgrade reference</a>.
                            </CardText>

                            <CardTitle as="h4" className="mt-4">Automated Shipping</CardTitle>
                            <CardText>
                                An <a href="https://hypixelskyblock.minecraft.wiki/w/Enchanted_Golden_Hopper">Enchanted Golden Hopper</a> sells overflow at
                                70% of NPC sell value once storage fills. The payout gives coins without collection credit or skill XP. Compare a shipping setup
                                such as Sheep or Slime with <a href="https://hypixelskyblock.minecraft.wiki/w/Corrupt_Soil">Corrupt Soil</a> against what you
                                would earn from manual collection. See the <a href="https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/">official 0.28 hopper changes</a>.
                            </CardText>

                            <CardTitle as="h3" className="mt-4">Island Layout & Organization</CardTitle>
                            <ul>
                                <li><strong>Spread minions out:</strong> Preview each minion’s required area in its menu. Many minions use a 5×5 working area.</li>
                                <li><strong>Central collection point:</strong> Place minions close enough for convenient collection and put Minion Storage next to the minion it serves.</li>
                                <li><strong>Fuel depot:</strong> Keep catalyst and fuel items near the entrance for quick access when adding boosts.</li>
                                <li><strong>Label minions:</strong> Use signs to label minion types. Makes tracking easier when managing many minions.</li>
                                <li><strong>Plan for expansion:</strong> Build your farm with future expansion in mind. You'll want to add more minions later.</li>
                            </ul>

                            <CardTitle as="h3" className="mt-4">Track Your Minion Income</CardTitle>
                            <CardText>
                                Measure what a minion produces over your usual collection interval. Record the drop value after fees, any hopper payout, and the recurring fuel cost to check:
                            </CardText>
                            <ul>
                                <li>Daily minion income (coins/day)</li>
                                <li>Income per minion to identify which ones underperform</li>
                                <li>Returns compared with other income sources such as farming and flipping</li>
                                <li>Return on fuel and upgrades</li>
                            </ul>
                            <CardText>
                                Repeat over multiple collection intervals to see whether Clay outperforms Snow for your playstyle or Diamond Spreading pays back more slowly than expected. Compare regular days separately from temporary perks like <a href="https://hypixelskyblock.minecraft.wiki/w/Derpy">Derpy’s double output</a>.
                            </CardText>

                            <hr />
                            <CardTitle as="h4" className="mt-4">FAQ: Minion Setup & Optimization</CardTitle>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How many minions do I need to make serious money?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Start with 1–2 and scale based on measured profit per slot. The result depends on the minion, fuel, storage, and market.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Is it worth upgrading Tier 1 to Tier 11 on one minion, or buying new minions?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Compare the additional net coins per day from each option. Minion tiers improve storage and often speed, but the output increase varies by type.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Should I buy an Enchanted Lava Bucket for every minion?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> An Enchanted Lava Bucket is a permanent way to increase speed. Compare its price with how much extra output the minion can store and sell.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: How often do I need to collect from minions?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Check your minion after your usual login interval. If it fills early, collect sooner, add Minion Storage or add automated shipping.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Is it worth combining Catalysts + Enchanted Lava Bucket?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Each minion has one fuel slot. Use a Catalyst by itself when the added drops during its three-hour duration cover its cost.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Can I make more flipping than minions generate?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Compare coins per active hour for flipping with net coins per real-world day for a minion setup. Minions can continue producing while you are offline.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: When should I start minion farming?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Start with the slots and materials you already have. Crafting early minions for collection progress can unlock more slots before you commit to an income setup.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardBody>
                                    <CardTitle as="h5">Q: Do minions work while I'm offline?</CardTitle>
                                    <CardText>
                                        <strong>A:</strong> Yes. Minions produce offline while they have room. Automated shipping can sell overflow when the minion runs out of storage.
                                    </CardText>
                                </CardBody>
                            </Card>

                            <hr />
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
