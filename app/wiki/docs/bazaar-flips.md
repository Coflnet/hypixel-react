---
title: "Bazaar Flipping Guide"
description: "How to bazaar flip with SkyCofl on the website and in game using /cofl bazaar"
order: 5
---

## How to make a Bazaar flip

Open [SkyCofl Bazaar Flips](/bazaar) to browse the market or run **`/cofl bazaar`** with the SkyCofl mod while signed in to see a personal plan. `/cofl bz`, `/cl bazaar`, and `/cl bz` are shorter aliases.

1. Pick an active item with room for profit after tax.
2. Place a competitive **buy order**.
3. Wait for it to fill and claim the items.
4. Check prices again and place a competitive **sell offer**.
5. Claim the coins and compare them with your cost for the units sold.

SkyCofl estimates profit per hour and fees and marks likely manipulated items in the spread list.

## What Bazaar flipping means

The Hypixel SkyBlock Bazaar has buy orders and sell offers:

- A **buy order** waits for another player to sell items into your order. **Sell Instantly** fills the highest buy orders first.
- A **sell offer** waits for another player to buy the items you listed. **Buy Instantly** fills the cheapest sell offers first.

A spread flip normally buys with a buy order and exits with a sell offer. The difference between those prices is the gross spread. An immediate buy followed by an immediate sale in the same market pays the higher sell-offer price and takes the lower buy-order price before tax. See the [SkyBlock Wiki Bazaar trading mechanics](https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading).

## Finding Bazaar flips on the website

Open [sky.coflnet.com/bazaar](/bazaar). The free Bazaar Flips page uses the live spread plus market activity to present candidates. Each result can show:

- **Buy-order price:** the approximate price at which you would place the entry order.
- **Sell-order price:** the approximate price for your sell offer.
- **Median:** market history for checking whether the current price is unusual.
- **Profit per hour:** an estimate from the current spread and weekly trading activity. It assumes you can capture that volume and uses a 1.125% sell-side fee.
- **Sells/hour** — the smaller of weekly instant-buy and instant-sell quantities divided by 168. This estimates market activity across all players.
- **Manipulation warning:** an indication that the current price is unusually far from its normal range.

Start with **Profit/Hour**, or choose **Volume ⇩** to find more active markets. Search by item name and use **Minimum Profit** to filter by the estimated coins per hour. Open a candidate to inspect the price history and live order book. Check both instant-buy and instant-sell activity in the Bazaar's Advanced Mode when deciding how much to order. See [Bazaar mechanics](https://hypixelskyblock.minecraft.wiki/w/Bazaar#Mechanics).

### Free spread flips versus Premium Bazaar Flips

The free [Bazaar Flips page](/bazaar) helps you compare spreads across the market. On [Premium Bazaar Flips](/premiumBazaar), the personal plan uses live order-book data and accounts for open buy orders, inventory and available order slots. Set your budget, check the sell-tax assumption and choose Active, Investing or Both. Select **Track in game** on an order and open your Minecraft inventory to see the manual trading steps.

## Finding Bazaar flips in the mod

Install and connect the [SkyCofl mod](/mod), join Hypixel SkyBlock, and run **`/cofl bz`** for a personal plan. To override the defaults, you can give it a mode, a whole-number holding horizon from 1 to 48 hours, and a coin budget.

```text
/cofl bz active
/cofl bz investing 24 5m
/cofl bz both 12 2m
```

Check the quantity, entry price, exit price, estimated net profit and tax shown on each plan row. Click a row to track it and open your inventory for the steps. If the quote expires, run the command again for updated prices. Free accounts see a selection of plan rows, and Starter Premium unlocks the rest.

### Searching and paging the spread list

Use an item name or page number to open the spread list. The list also appears when you use the command without signing in. The default spread results use your known purse for comparisons, and the visibility setting can hide likely manipulated items. Starter Premium can show additional results.

- **`/cofl bazaar 2`** — show page 2.
- **`/cofl bazaar <item name>`** — search for an item, using a higher comparison budget than the default spread list.
- **`/cofl bazaar help`** — show list syntax.

Hover a spread-list result for entry and exit prices, estimated fees, and recent activity. Clicking it runs Hypixel's `/bz <item>` search, which requires an active Booster Cookie.

### Bazaar profit history

The mod can track completed Bazaar flips across verified Minecraft accounts:

- **`/cofl bazaar history`** or **`/cofl bz h`** — summarize recent Bazaar profit.
- **`/cofl bz history 30`** — summarize the last 30 days.
- **`/cofl bz history <account> <days>`** — restrict the summary to one verified account.
- **`/cofl bz list`** or **`/cofl bz l`** — list recent completed flips.
- **`/cofl bz list <account> <days>`** — list completed flips for one verified account and time window.

The default history window is seven days. The summary uses claimed sale proceeds and the tracked acquisition cost for the units sold. It shows outstanding inventory value separately from realized profit.

### `/cofl getbazaarflips` is different

`/cofl getbazaarflips` controls the continuous Bazaar finder used by compatible auction-flipper setups. On current AFv3 setups, enabled Bazaar recommendations are distributed automatically. The command now mainly confirms that the Bazaar finder is enabled or offers a clickable setting change when it is disabled.

Use **`/cofl bazaar`** for an on-demand plan or add an item name to search spreads. Use the Bazaar finder setting for compatible recommendations delivered continuously.

## A detailed first-flip walkthrough

1. Open `/bazaar` or run `/cofl bazaar`.
2. Prefer an item with meaningful hourly sales and a stable recent price.
3. Reject suspiciously large margins with thin volume or a manipulation warning.
4. Decide how much to allocate. Start small and do not commit the entire purse.
5. Click the in-game result or open the item in the Bazaar.
6. Inspect the first several buy and sell orders, not just the top number.
7. Place a competitive buy order near the displayed entry price.
8. Watch the order. If it does not fill, reassess instead of repeatedly chasing the price.
9. Claim filled items.
10. Inspect the market again because the exit can change while the buy order fills.
11. Place a competitive sell offer near the displayed exit price.
12. Claim the coins when sold.
13. Compare realized profit with the estimate, including all fees and partially filled orders.

## How to choose a good Bazaar item

A good candidate usually has:

- Enough spread to remain profitable after fees and small price changes.
- Consistent volume on both sides of the market.
- Multiple orders near the top price rather than one fragile wall.
- A stable recent median and no obvious manipulation spike.
- A position size small enough to exit without overwhelming normal demand.

A huge percentage margin is not automatically good. Low-volume items can show attractive spreads precisely because few players trade them.

## Fees and net profit

The base Bazaar tax is **1.25% of sale proceeds**. Bazaar Flipper I reduces it to **1.125%**, and level II to **1%**. Sell-offer tax is applied when you claim the coins. Derpy's quadruple tax perk can change the rate. See [Bazaar trading features](https://hypixelskyblock.minecraft.wiki/w/Bazaar#Trading_Features) and [Hypixel's mayor patch notes](https://hypixel.net/threads/hypixel-skyblock-patch-notes-0-20-3-better-mayors.5692280/).

**Net profit = units sold × (sale price per unit × (1 − tax rate) − cost per unit).** At 1.25%, buying 100 units for 1,000 each and selling them for 1,040 each gives about 2,700 coins after tax.

On a partial fill, calculate realized profit for the units you sold and track the remaining inventory. Recheck the sell price after you claim the buy order, especially if selling quickly would take several levels of existing buy orders.

Recalculate when your actual tax rate differs from the estimate, you move or cancel an order, another player outbids or undercuts you, or you use an instant trade. Leave room in the spread for changes in price before both sides fill.

## Manipulation and market risk

SkyCofl compares current prices with its long Bazaar history. A price far above its normal range can be marked as likely manipulated. The warning is not proof: updates and genuine demand spikes can also move a market.

When an item is flagged:

1. Check the recent price graph and median.
2. Inspect order depth.
3. Look for a plausible game update or event.
4. Reduce the position or skip it when the move cannot be explained.

You can hide likely manipulated items in the mod with the [showhideManipulated setting](/wiki/settings#showhidemanipulated-hidemanipulated).

## Common Bazaar-flipping mistakes

- Reversing the workflow by instant-buying and instant-selling.
- Reading gross spread as guaranteed net profit.
- Choosing the largest margin without checking volume.
- Spending the whole purse on one item.
- Constantly outbidding by large amounts and destroying the margin.
- Holding after the market changes because an old estimate looked profitable.
- Forgetting to claim filled orders, so tracked profit remains outstanding.
- Confusing `/cofl bazaar` with the continuous `/cofl getbazaarflips` finder.

## Troubleshooting

### `/cofl bazaar` returns no useful matches

For a plan, check your available order slots and run the command again after opening Manage Orders. If the mod cannot see your purse, supply a budget such as `/cofl bz active 12 500k`. For the spread list, try a page number or item search and check whether `showhideManipulated` is filtering that item.

### A displayed result no longer has the same profit

Bazaar prices and order priority change continuously. Recheck both sides before each order, and refresh a plan when its quote expires.

### Profit history is empty

Confirm the Minecraft account is verified, the mod observed the purchase and sale, and you claimed the sale proceeds within the selected time window.

### I need every command and setting

See the [complete mod command reference](/wiki/mod-commands) and [settings reference](/wiki/settings), or run `/cofl help` in game.

## Related pages

- [Live Bazaar Flips](/bazaar)
- [Premium Bazaar Flips](/premiumBazaar)
- [What is Bazaar Flipping?](/guides/what-is-bazaar-flipping)
- [How to Make Money with Bazaar Flipping](/guides/how-to-make-money-with-bazaar-flipping)
- [Complete mod command reference](/wiki/mod-commands)
- [All feature guides](/wiki/feature-guides)
