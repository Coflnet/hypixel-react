This is the current frontend for https://sky.coflnet.com.
You can contribute by opening pull requests.
Cluster CI builds the production image after pushes.

This project uses Next.js (https://github.com/vercel/next.js).

## Available Scripts

Development and production builds support Node.js 26. Use npm 11, matching the
version pinned in `package.json`, to keep clean installs deterministic.

In the project directory, you can run:

### `npm run dev`

Runs the app in the development mode.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br />
You will also see any lint errors in the console.

### Update SkyBlock icons

The web font used for mayor perks and item lore comes from Hypixel's default SkyBlock text font.
To refresh every icon, run the following from the repository root with Python 3.

```sh
python3 -m venv /tmp/skyblock-font-env
/tmp/skyblock-font-env/bin/pip install Pillow FontTools Brotli
/tmp/skyblock-font-env/bin/python scripts/update-skyblock-symbols.py
```

The updater downloads the newest pack format from the [Hypixel pack API](https://api.hypixel.net/v2/resources/packs), verifies its published hash, and writes the WOFF2 font and upstream license to `styles/fonts/`. For an offline rebuild, pass `--pack path/to/SkyBlock.zip`.

### Cypress tests

Use the production server, as `.github/workflows/playwright.yml` does:

```sh
npm ci
TEST_RUNNER=true NEXT_PUBLIC_TEST_RUNNER=true npm run build
TEST_RUNNER=true NEXT_PUBLIC_TEST_RUNNER=true npm start
```

In another terminal, run `npm run cypress:verify`: the whole suite once in headless
Electron, with retries disabled. CI also repeats changed specs twice and splits the
work over four runners (`--shard <n>/<count>`). When a spec gets slow, add it to the
table in `scripts/cypressShards.mjs` so the shards stay even. For a focused replay, append
`-- --spec cypress/e2e/account-active-subscription.cy.ts,cypress/e2e/forge.cy.ts`.
JUnit reports and screenshots are written under `test-results/cypress`.

CI uses Ubuntu 24.04, the Node major in `.nvmrc`, the npm version in
`package.json`, and dependencies from `npm ci`. Local checks should use the same
versions. Cypress defaults remain test isolation enabled, a 1000×660 viewport,
and sequential specs within a shard. Machine capacity and load can still differ, so synchronize
on requests, listener registration, and completed dialog transitions.
Record exact Node and npm versions with verification results, and report external
workstation runs separately from DevServer and GitHub CI. Matching the Node major
and Cypress version alone does not establish environment parity.

The default base URL is `http://localhost:3000`. Also replay focused network
fixtures with `CYPRESS_baseUrl=http://127.0.0.1:3000`: `properties.js` selects
remote command URLs on localhost and relative command URLs on 127.0.0.1.
Fixtures must cover both, including background requests triggered by fake clocks.
`npm run build` and `npm start` automatically select fixed server-side SkyApi
fixtures when `TEST_RUNNER=true`. This also runs the fixture guard check before
the test build. Normal production Docker builds do not set `TEST_RUNNER` or reuse
test build artifacts.
For SSR-hydrated queries, wait for the intercepted browser response before
asserting fixture data; a browser intercept cannot replace a server-side fetch.

### `npm run build`

Builds the app for production to the `build` folder.<br />
It correctly bundles React in production mode and optimizes the build for the best performance.

### `npm run start`

Runs the app in the production mode.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.
