import { skyApiFixtures as data } from './skyApi'
import { forgeFlips } from './forge'
import { taskFixtures } from './tasks'
import { bazaarSpreadFlips, itemNames, katFlips, minionRanking } from './liveData'
import { getMayorFixtures } from './mayor'

// Called only by the guarded Node instrumentation hook. Match exact public API
// request families used by the historical Cypress routes; an unknown fixture URL
// is an error, so these tests cannot quietly fall back to changing live data.
export function getSsrFixture(input: RequestInfo | URL, init?: RequestInit): Response | undefined {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (raw === 'https://api.hypixel.net/v2/resources/skyblock/election') {
        return Response.json(getMayorFixtures(Date.now()).hypixel)
    }
    if (!raw.startsWith('https://sky.coflnet.com/api/')) return undefined
    const url = new URL(raw)
    const method = init?.method || (input instanceof Request ? input.method : 'GET')
    const path = url.pathname.slice('/api/'.length)
    if (method === 'POST' && path === 'items/names') return getItemNamesFixture(init?.body)
    if (method !== 'GET') return undefined

    let body: unknown
    if (path === 'flip/stats/player/00000000000040008000000000000001') return Response.json({ message: 'Tracker unavailable' }, { status: 503 })
    else if (path === 'flip/stats/player/00000000000040008000000000000002') body = { flips: [], totalProfit: 0 }
    else if (path === 'flip/stats/player/00000000000040008000000000000003') body = {
        flips: [{
            itemTag: 'DIAMOND', itemName: 'Yesterday’s Diamond', tier: 'COMMON', uId: 1, finder: 0,
            originAuction: '00000000000040008000000000000001', soldAuction: '00000000000040008000000000000002',
            pricePaid: 100, soldFor: 200, profit: 100, propertyChanges: [], flags: 'None',
            buyTime: new Date(Date.now() - 7200000).toISOString(),
            sellTime: new Date(Date.now() - 3600000).toISOString()
        }],
        totalProfit: 100
    }
    else if (path === 'flip/forge') body = forgeFlips
    else if (path === 'craft/profit') body = data.crafts
    else if (path === 'kat/profit') body = katFlips
    else if (path === 'flip/bazaar/spread') body = bazaarSpreadFlips
    else if (path === 'minions/best') body = minionRanking
    else if (path === 'mayor') {
        const from = Date.parse(url.searchParams.get('from') ?? '')
        const to = Date.parse(url.searchParams.get('to') ?? '')
        body = getMayorFixtures(Date.now()).elections
            .filter(record => Date.parse(record.start ?? '') >= from && Date.parse(record.start ?? '') <= to)
            .map(record => ({ ...record, candidates: null }))
    }
    else if (path.startsWith('mayor/')) {
        const election = getMayorFixtures(Date.now()).elections.find(record => path === `mayor/${record.year}`)
        return election ? Response.json({ ...election, start: null, end: null }) : Response.json({ message: 'Election not found' }, { status: 404 })
    }
    else if (path === 'tasks') body = url.searchParams.get('includeUnavailable') === 'true' ? [...taskFixtures.list, ...taskFixtures.unavailable] : taskFixtures.list
    else if (path.startsWith('tasks/')) return getTaskFixture(path.slice('tasks/'.length))
    else if (path === 'items/bazaar/tags') body = data.bazaarTags
    else if (path === 'items') body = Object.values(data.items)
    // a real player (its name still comes from the live api) whose server-side auction load is rate limited
    else if (path === 'player/cd0cc8da7fc148c280893a94e591f991/auctions') {
        return new Response('API calls quota exceeded! maximum admitted 30 per 10s.', { status: 429, headers: { 'Retry-After': '1' } })
    } else if (path.startsWith('player/b876ec32e396476ba1158438d83c67d4/')) {
        const page = url.searchParams.get('page')
        if (path.endsWith('/auctions')) body = page === '0' ? data.playerAuctions : []
        else if (path.endsWith('/bids')) body = page === '0' ? data.playerBids : []
    } else if (path.startsWith('auction/')) {
        const id = path.slice('auction/'.length)
        if (id === '00000000000040008000000000000000') return Response.json({ message: 'Auction not found' }, { status: 404 })
        body = data.auctions[id as keyof typeof data.auctions]
    } else {
        const details = path.match(/^item\/([^/]+)\/details$/)
        const history = path.match(/^item\/price\/([^/]+)\/history\/(day|week|month|year)$/)
        if (details) body = data.items[details[1] as keyof typeof data.items]
        // the price service has nothing for the fixture enchantments that come from the enchanting table; Cleave IV's load fails instead
        else if (history && history[1] === 'ENCHANTMENT_CLEAVE_4') return Response.json({ message: 'price history unavailable' }, { status: 500 })
        else if (history && history[1] in data.items) body = history[1].startsWith('ENCHANTMENT_') ? [] : data.prices
        else if (/^bazaar\/(BOOSTER_COOKIE|ENCHANTMENT_SHARPNESS_6)\/history\/(hour|day|week)$/.test(path)) body = []
    }

    if (body !== undefined) return Response.json(body)
    const coveredItem = Object.keys(data.items).some(tag =>
        path.startsWith(`item/${tag}/`) || path.startsWith(`item/price/${tag}/`) || path.startsWith(`bazaar/${tag}/`)
    )
    if (coveredItem || /^(tasks(?:\/|$)|flip\/forge|craft\/profit|kat\/profit|flip\/bazaar\/spread|minions\/best|items(?:\/|$)|player\/b876ec32e396476ba1158438d83c67d4\/|auction\/)/.test(path)) {
        throw new Error(`Missing Cypress SSR fixture for ${url.pathname}${url.search}`)
    }
    return undefined
}

function getItemNamesFixture(body: BodyInit | null | undefined): Response {
    const tags: string[] = typeof body === 'string' ? JSON.parse(body) : []
    return Response.json(Object.fromEntries(tags.filter(tag => tag in itemNames).map(tag => [tag, itemNames[tag]])))
}

function getTaskFixture(path: string): Response {
    const [slug, part, ...rest] = path.split('/')
    if (rest.length > 0 || (part && part !== 'setups')) {
        throw new Error(`Missing Cypress SSR fixture for /api/tasks/${path}`)
    }
    const taskBody = taskFixtures.tasks[slug]
    if (!taskBody) return Response.json({ slug: 'task_not_found', message: 'No task' }, { status: 404 })
    if (!part) return Response.json(taskBody)
    const setups = taskFixtures.setups[slug]
    if (setups) return Response.json(setups)
    return Response.json({ slug: 'gear_setups_not_found', message: 'No setups' }, { status: 404 })
}
