---
title: "Expert Configs"
description: "How to get, load and publish SkyCofl Expert Configs"
order: 9
---

## What is an Expert Config?

An Expert Config is a ready-made set of flip filters, blacklists/whitelists and
other mod settings, built and tuned by an experienced SkyCofl player. Loading
one saves you the time of building your own filters from scratch. See
[Managed updates](#managed-updates) for how to receive new versions.

Some Configs are free. Others have a price in CoflCoins, set by the creator.

## Getting a Config

1. Run `/cofl configs` to browse what's available (or `/cofl configs help` for
   sorting and rating options — see the [command reference](./mod-commands)
   for the full list).
2. Run `/cofl buyconfig <expert name> <config name>` for the one you want,
   whether it's free or paid.
3. If you haven't accepted the current Expert Marketplace agreement yet, the
   mod shows you that prompt first — accept it, then run `buyconfig` again.
4. Review the Expert, version, change notes and price, then click the
   confirmation. A free Config is added immediately; a paid one charges your
   CoflCoins and adds the licence right after. If the confirmation is still
   processing, just run `buyconfig` again — it resumes the same order instead
   of charging you twice.
5. The Config loads automatically once it's added. Full terms for buying
   Configs, including your rights as a buyer, are in the
   [Expert Marketplace terms](https://coflnet.com/legal/current/expert-marketplace-terms-en.md).

### Receiving a gift from a creator

A creator can give you complimentary access with
`/cofl giftconfig <config name> <your ign>`. First, use `/cofl buyconfig`
for a Config listing and accept the Expert Marketplace agreement when prompted.
The creator can take a gifted Config back later with
`/cofl takeconfig <config name> <your ign>`, for example if it was shared or
copied against the terms it was given under.

## Managing your configs

- **List what you own:** `/cofl ownconfigs` shows every Config you've added,
  with a clickable **[Load]** button for each.
- **Load or switch:** `/cofl loadconfig <expert name> <config name>` loads a
  Config you already own — this is what the **[Load]** button runs for you.
- **Back up first:** loading a Config overwrites your current filters. Run
  `/cofl backup add <name>` before loading one, so you can restore your own
  setup with `/cofl restore <name>` afterwards if you want it back. See the
  [command reference](./mod-commands) for details.

### Managed updates

Buying or adding a Config gives you a personal licence to that version and
five years of access to updates the creator publishes. For a loaded Config,
enable automatic updates with `/cofl configs autoupdate` or use
`/cofl updatecurrentconfig` to apply an available update manually. The creator
decides whether to publish new versions. Coflnet may offer a free extension
of up to two years. Hover over the Config in `/cofl ownconfigs`
to check when its managed update period ends.

## If a purchase is undone

A refund or chargeback on a Config purchase removes your licence and the
managed copy. Simply opening a payment dispute does not, by itself, remove
anything.

If your payment went through but the Config never showed up, run
`/cofl buyconfig` again first — it safely resumes the same order. Contact
support if it still doesn't appear.

## Want to publish a Config?

Run `/cofl sellconfig <name> [price] [change notes]` to publish your current
filter setup as a Config (leave out the price, or set it to `0`, to publish it
for free). The first time, you'll be asked to accept the current Creator
Marketplace agreement — accept it, then run `sellconfig` again to publish. New
creators apply through the Coflnet Discord. Fees, payout details and the
creator approval process are covered in the
[Creator licence](https://coflnet.com/creator-license).
