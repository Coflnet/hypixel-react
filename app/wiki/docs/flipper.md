---
title: "Auction Flipper"
description: "Master the art of auction house flipping"
order: 4
---

The Auction Flipper is SkyCofl's flagship feature that helps you find profitable auction house flips in Hypixel SkyBlock.

## How It Works

The flipper analyzes every new auction and compares it to:
- Historical sale prices of similar items
- Current lowest BIN prices
- Market trends and volume data

When an auction is significantly underpriced, it appears as a "flip" with estimated profit.

## Getting Started

1. Visit the [Flipper page](/flipper)
2. Log in with Google for full features
3. Wait for flips to appear
4. Click the body of a flip card to copy its `/viewauction <uuid>` command. The card header opens the auction details on the website.
5. If the site opens the auction through your connected mod, it confirms that in the browser. Otherwise, paste the copied command into Minecraft chat.

## Understanding Flip Information

Flip cards can show:
- **Cost**: What you need to pay
- **Target Price**: Expected selling price
- **Estimated Profit**: Potential profit after taxes
- **Volume**: How often this item sells
- **Seller**: Who's selling the item

### Flip Badges
- **BIN**: Buy It Now auction
- **SOLD**: Auction already ended

## Flip Finders

Different algorithms find different types of flips:

- **Flipper (FLIP)** uses historical sales of similar items, accounting for modifiers.
- **Sniper (SNIPE)** quickly looks for listings below comparable active Buy It Now prices. Obvious flips can attract more competition.
- **Sniper Median (MSNIPE)** uses estimated resale value from prior sales. See the [video explanation](https://www.youtube.com/watch?v=nfMo5CeJDgc).
- **User (Whitelist)** lets you match new auctions against your own rules. Check prices before buying an item matched by a whitelist.

See [Flip Finders](/wiki/flip-finders) for all options.

## Customization

### Display Options
- Hide/show cost, profit, volume
- Customize number formatting
- Adjust extra information fields
- Toggle seller information

### Filters
- Minimum profit amount
- Minimum profit percentage
- Maximum cost limit
- Minimum volume threshold
- BIN-only auctions

### Restrictions
Create blacklists and whitelists:
- **Blacklist**: Hide specific items/sellers
- **Whitelist**: Show matching items ahead of the normal blacklist. Finder selection, BIN-only mode, and a forced blacklist still apply.
- **Filters**: Use complex criteria
- **Tags**: Organize your restrictions and add one filter group to another with the `ForTag` meta filter


## Best Practices

### For Beginners
1. Start with higher profit margins (1M+)
2. Focus on items you know
3. Check volume before buying
4. Verify prices manually and report wrong estimates. In the mod, open the flip’s **✥** menu to report it. Include the six-digit report code when you follow up on Discord. Ask support whether a report of AI Finder mispricing qualifies for a reward.

### Advanced Tips
1. Use multiple finders for coverage
2. Set up item-specific whitelists
3. Monitor market trends to adjust what you flip
4. Adjust filters based on your budget. When the mod has a purse balance, it applies the configured purse limit to regular finder results. The User finder is exempt.

### Risk Management
- Never invest more than you can afford to lose
- Diversify across different item types, about 10 items are recommended, update announcements can tank item values
- Be cautious with low-volume items
- Keep some liquid coins for opportunities

## Common Issues

### No Flips Showing
- Check your filters aren't too restrictive, you can use `/cofl blocked` in game to get a list of most common reasons why flips are not showing
- Ensure you're logged in for premium features
- Lower your minimum profit threshold

### Flips Already Sold
- High-profit flips can sell quickly. See [Premium Features](/wiki/premium) for how delivery timing varies by tier.
- Focus on lower-value flips with less competition

### Profit Calculations Wrong
- Estimates are based on historical data
- Market conditions change rapidly due to game updates
- Report consistently wrong estimates

## Mod Integration

Use our Minecraft mod for the best experience:
- Flips appear directly in chat
- One-click auction viewing
- Customizable notifications
- Profit tracking

Commands:
- `/cofl` - Main menu
- `/cofl help` - List all commands
- `/cofl profit` - View your profits
