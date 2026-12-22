---
title: "API Access & Token Management"
description: "Manage your API access, check blacklist status, and learn how to authenticate API requests"
order: 11
---

## API Authentication

If you want to get a lot of data or need to unblock your IP after being rate-limited, you can authenticate your API requests with a **Premium+** subscription.

### Your Token & Blacklist Status

<ApiAccessStatus />

### Third-party access with OAuth 2.0

Any client can use the authorization code flow with PKCE without registering. The consent screen shows the exact callback address and requested access. A client ID, if supplied, is self-assigned and does not verify the app’s identity.

For a local MCP tool, start an HTTP callback listener bound to loopback, for example `http://127.0.0.1:53682/oauth/callback`. You can also use `localhost` or `[::1]`. Remote clients must use an HTTPS callback. Never ask users to share Google credentials or browser session tokens.

1. Generate a random state and a fresh PKCE verifier. Keep both in your app. Compute the S256 challenge as the unpadded base64url SHA-256 digest of the verifier.
2. Open `https://sky.coflnet.com/oauth/authorize` in the user's browser with URL-encoded `response_type=code`, `redirect_uri`, `state`, `code_challenge` and `code_challenge_method=S256`. Optionally include a self-assigned `client_id`. Omit `scope` or send `scope=read` for read-only access. Request the space-separated scope `read write` when the client needs to make changes.
3. After the user signs in and approves, check the returned state before using the code. A cancellation returns `error=access_denied`.
4. Within five minutes, POST an `application/x-www-form-urlencoded` body to `https://sky.coflnet.com/api/oauth/token` containing `grant_type=authorization_code`, the exact same `redirect_uri`, the returned `code` and the original `code_verifier`. Include the same `client_id` if you sent one in the authorization request.
5. Use the returned `access_token` as a bearer token. Access expires after 24 hours. Ask the user to authorize again when needed. There is no refresh token.

Read access covers ordinary account API reads, including transaction history. Read and write access also covers changes to settings, notifications, trades and subscriptions, and lets the client start checkout. Accepting terms, deleting the account, linking the mod, making Google-confirmed purchases and opening website sessions still require signing in on the website.

### How to get your own token manually

1. Go to [sky.coflnet.com](https://sky.coflnet.com) and log in with Google
2. Open your browser's developer console (F12)
3. Run: `localStorage.getItem('googleId')`
4. Copy the returned string — this is your Account token

### Passing the token

Add the `Authorization` header to your API requests:

**cURL:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" https://sky.coflnet.com/api/bazaar/BOOSTER_COOKIE/snapshot
```

**Python:**
```python
import requests

headers = {"Authorization": "Bearer YOUR_TOKEN"}
response = requests.get(
    "https://sky.coflnet.com/api/bazaar/BOOSTER_COOKIE/snapshot",
    headers=headers
)
print(response.json())
```

**JavaScript:**
```javascript
const response = await fetch(
  "https://sky.coflnet.com/api/bazaar/BOOSTER_COOKIE/snapshot",
  { headers: { "Authorization": "Bearer YOUR_TOKEN" } }
);
const data = await response.json();
console.log(data);
```

### Account token vs. player API key

The API accepts account bearer tokens and player API keys.

1. **Account bearer token**\
  Obtain a scoped token through OAuth for an integration, or use your own website account token for personal requests.\
  Use this for Premium / Premium+ gated endpoints, bazaar exports, archive access, low-supply items, lowball management, and automatic IP unblocking.\
  Preferred transport: `Authorization: Bearer YOUR_TOKEN`.

2. **Player API key**  
  Generated in-game with `/cofl api` and meant for `/api/player/*` endpoints such as `/api/player/extracted`, `/api/player/bazaar/orders`, and `/api/player/bazaar/flips`.  
  These keys currently expire after 180 days.  
  Send the key in the `X-Api-Key: YOUR_PLAYER_API_KEY` request header. Existing integrations can still use the legacy `apiKey`, `apikey`, or `key` query parameter.

> **Legacy header:** `GoogleToken: YOUR_TOKEN` is still accepted by the backend for account-token authentication, but new integrations should prefer `Authorization: Bearer ...`.

**Player data example:**
```bash
curl -H "X-Api-Key: YOUR_PLAYER_API_KEY" https://sky.coflnet.com/api/player/extracted
```

### Terms of use

- **Free access:** The API is provided free of charge.
- **Personal use / no redistribution (non-Premium+):** For non-Premium+ users, data obtained via the API is intended for personal use only and may not be redistributed, republished, or resold in any form without explicit permission.
- **Premium+ — expanded usage rights:** Premium+ subscribers are permitted to analyze and use data obtained from any API endpoints (including for commercial purposes) provided that the use does not create a product or service that directly competes with SkyCofl features and an active Premium+ subscription is maintained.
- **Prohibited uses:** Providing the API data as a service, bulk redistribution, or using the data to directly compete with SkyCofl is prohibited unless agreed otherwise.

## IP Blacklist & Unblocking

If you exceed the API rate limits continuously, your IP may be automatically blocked. This can happen from:

- Accumulating too many rate-limit (429) violations — after 500 violations your IP is banned
- Changing IPs frequently to bypass rate limits will get you banned faster
- Please identify yourself in the user-agents, not doing so can get you banned quicker

### How to unblock your IP

1. **Get Premium+** at [sky.coflnet.com/premium](https://sky.coflnet.com/premium)
2. **Pass your token** with API requests using the `Authorization: Bearer` header
3. Your IP will be **automatically unblocked** when the API sees a valid Premium+ token
4. Alternatively, use the unblock button above if you're logged in

### Staying unblocked

- Always include your `Authorization: Bearer` header in requests
- Premium+ users with a valid token are auto-unblocked from IP bans, but the default `30 req/10s` and `100 req/min` windows still apply unless a custom application/client limit has been configured for you.
- Respect `429` responses and `Retry-After` even with premium. The `X-Rate-Limit-*` headers only describe the longest active window and may not warn you before a `10s` burst limit is hit.

## Rate Limit Summary by Tier

| Feature | Free | Premium | Premium+ |
|---------|------|---------|----------|
| General API | 30 req/10s and 100 req/min | Same | Same by default, auto-unblock with token |
| Bazaar export | ❌ | 5 units/5 min, 180 days | 5 units/5 min, data since 12 Mar 2020 |
| Auction archive overview | ❌ | Last 30 days | Last 1,500 days |
| Auction archive export | ❌ | Last 30 days | Max 4 queued jobs, data since November 2019 |
| Archive pagination | ❌ | Pages 0 to 10 | Available |
| IP ban recovery | ❌ | ❌ | Auto-unblock with token |

Uncached archive overview queries have a two-second delay. See [archive filters and limits](/wiki/api#auction-archive-rate-limits) for required date fields.

> **Export cost units:** A standard bazaar export costs 1 unit. A full order book export costs 3 units. You can make up to 5 units per 5-minute window.

For custom rate limits for your application, contact us on [Discord](https://discord.gg/wvKXSHt). Those limits are configured per custom application/client and are not enabled automatically by a Premium+ token.
