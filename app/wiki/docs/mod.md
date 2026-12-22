---
title: "Minecraft Mod"
description: "Enhance your in-game experience with the SkyCofl mod"
order: 7
---

The SkyCofl mod brings auction house data, ah flips, bazaar flips, craft flips etc directly into your Minecraft client so you don't have to switch windows.

## Installation

### Requirements
Use a Minecraft version supported by both Hypixel SkyBlock and the [SkyCofl release you download](https://modrinth.com/mod/skycofl/versions). Install Fabric Loader and Fabric API for that same Minecraft version.

### Recommended setup
1. **Install Prism Launcher**: from [prismlauncher.org](https://prismlauncher.org/).
2. In **Create Instance**, choose the matching Minecraft version and select **Fabric** as the mod loader.
3. Select the new instance, then open **Edit Instance → Mods → Download mods**.
4. Select **Fabric API** and **SkyCofl**, then click **Download and Install**.
5. Click **Play**, join SkyBlock, and run `/cofl help` for commands.

You can also install SkyHanni or Skyblocker for additional features when they support your Minecraft version.

Do not use the retired 1.8.9 Forge path for SkyBlock. Hypixel won't let you join Skyblock with 1.8.9.

## Core Features

### Price Information
- **Item Tooltips**: See median prices, lowest BIN, and volume
- **Bazaar Prices**: Real-time buy/sell prices on all items and highlighting if you have the top order in the bazaar order menu
- **Crafting Prices**: View prices of clean craft cost and full craft cost (including enchant value etc.)
- **Profit Estimates**: Highlights potential flip profits while browsing the ah
- **Coins per bit**: See how many coins you can make per bit items in the community center or buying skins/firesales

### Flip Notifications
- **Real-time Flips**: Get notified of profitable auctions
- **Custom Filters**: Use `/cofl blacklist` and `/cofl whitelist` to manage [flip filter rules](/wiki/filters).
- **Sound Alerts**: Audio notifications for new flips
- **Chat Integration**: Flips appear in chat with clickable links

### Lowballing
Lowballing means offering a quick purchase below the price you expect on resale. Check comparable sold items, fees and how long you might have to hold the item before making an offer.
- **Trade warning**: If you overpay according to our price estimations a warning is displayed on the trade confirm button
- **Value estimation**: The sum of left and right side of trade items values is also displayed on the confirm button
- **Market Value**: The median market value of items with similar valuable modifiers is displayed on every item
- **/cofl lowball**: Allows you to register as lowballer and be notified if anybody trying to sell an item that matches your filters
- **Insta sell price**: With `/cofl lore` you can configure to see the estimated instasell price on every item and make an educated offer accordingly
- **Trade tracking**: The tracker can use observed trades to estimate the purchase cost. Check bundle prices against your own records.

## Commands

### Basic Commands
- `/cofl help commands` - List all commands (there are multiple pages of them)
- `/fc <message>` - Write in flipper chat that syncs with discord
- `/cofl lore` - Edit what lore is shown in the item tooltip (when hovering)
- `/cofl set` - show current settings

### Flip Commands
- `/cofl flip` - Toggle ah flip notifications
- `/cofl set <setting> <value>` - Configure settings
- `/cofl forge` - Shows profitable forge flips
- `/cofl bazaar` - Opens the [Bazaar planner](/wiki/bazaar-flips) when signed in. Add an item name to search spreads.
- `/cofl ananke` - Shows most profitable items to use ananke feathers on
- `/cofl attributeflip` - Shows auction items you could resell after adding an enchantment or another modifier
- `/cofl crafts` - Shows profitable auction house, bazaar and bazaar to ah craft flips
- `/cofl fusionflip` - Displays the most profitable buy order, fusion machine combining and sell order flips
- `/cofl task` - Shows a breakdown of what is the most profitable money making method for you currently (tracks items you collect to update estimate in real time). Community averages are on the [live money making methods page](/tasks)
- `/cofl profit` - Shows estimated profit from tracked Auction House flips. Use `/cofl bz history` for Bazaar results.
- `/cofl lowball` - Allows you to register as a lowballer or offer an item to lowballers for a good price, you can decide if you want more coins or a faster buyer

### Utility Commands
- `/cofl ahtax <amount>` - get the tax amount for a given amount
- `/cofl reminder add <time> <note>` - Set a reminder
- `/cofl craftbreakdown` - Shows cost of modifiers for a given item
- `/cofl networth` - Shows your networth with up to date bazaar and ah prices
- `/cofl minion` - Displays the most profitable minions

### Advanced Commands
- `/cofl cheapmuseum` - Calculates and shows the cheapest way to get skyblock exp via museum donations
- `/cofl leaderboard` - Profit leaderboards (Premium+)
- `/cofl configs` - Get configs from other users
- `/cofl bzmove` - Shows biggest price movement on the bazaar in the last 24 hours



## Safety and Security

Hypixel's [Allowed Modifications policy](https://support.hypixel.net/hc/en-us/articles/6472550754962-Hypixel-Allowed-Modifications) says players use mods at their own risk. The optional BIN overlay changes the size and layout of the buy and confirm controls. Replacing Hypixel's purchase menu with `/cofl setgui` may violate its rules. Use `/cofl setgui off` to use Hypixel's menu. See the [December 2026 release notes](/updates/2026/12).

## Updates and Support

### Automatic Updates
- Mod checks for updates automatically
- Notifications appear in-game
- Download links provided
- Changelog available on the [release page](https://github.com/Coflnet/SkyblockMod/releases)
- Most calculation commands don't require mod updates as they are done on our servers

### Getting Help
- **Discord**: Join our community server
- **Commands**: Use `/cofl help` in-game
- **Website**: Look around in our documentation

### Contributing
- **Bug Reports**: Help us improve
- **Feature Requests**: Suggest new features and upvote existing ones that you like so we can prioritize them
- **Feedback**: Share your experience any time good or bad

## Advanced Features

### API Integration
- For [SkyCofl API](/wiki/api) player endpoints, generate a player key with `/cofl api`. Account endpoints use a separate bearer token. See [API access and authentication](/wiki/api-access).

### Customization
- Custom chat formats
- Personalized filters

### Analytics
- Detailed profit tracking
- Market trend analysis
- Performance metrics
- Success rate statistics
