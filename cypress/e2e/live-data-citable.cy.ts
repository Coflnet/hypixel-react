// Runs against the TEST_RUNNER build: /kat, /bazaar and /minions are served from test-fixtures/liveData.ts.
// Crawlers and AI assistants read the raw server HTML, so the real top rows and a summary must be in it.

function serverHtml(path: string) {
    return cy.request(path).its('body').then(body => String(body))
}

// Assertions get the small summary section, not the whole page: chai copies the actual value into its
// message, and with the ~1 MB bazaar page that stalls the Cypress command log.
function summarySection(html: string): string {
    const section = html.match(/<section[^>]*data-cy="live-summary"[^>]*>[\s\S]*?<\/section>/)
    expect(section, 'server-rendered summary').to.not.equal(null)
    return section![0].replace(/<!-- -->/g, '')
}

function itemListNames(section: string): string[] {
    const script = section.match(/<script type="application\/ld\+json">(.*?)<\/script>/)
    expect(script, 'ItemList JSON-LD').to.not.equal(null)
    const list = JSON.parse(script![1])
    expect(list['@type']).to.equal('ItemList')
    return list.itemListElement.map((element: { name: string }) => element.name)
}

function expectInPage(html: string, text: string) {
    expect(html.includes(text), `page contains "${text}"`).to.equal(true)
}

function expectNoPlaceholders(html: string) {
    expect(/cheated the blur/i.test(html), 'placeholder rows in the page').to.equal(false)
}

describe('Live data pages in the server HTML', () => {
    it('has the real top Kat flips, a summary and a timestamp instead of placeholders', () => {
        serverHtml('/kat').then(html => {
            expectNoPlaceholders(html)
            // the blurred top card itself carries the real numbers
            expectInPage(html, '43,210,000')
            const section = summarySection(html)
            expect(section).to.contain('Top Kat flips right now')
            expect(section).to.contain('Ender Dragon (Epic → Legendary)')
            expect(section).to.contain('~43.2M profit · buy 1M · 14 days')
            expect(section).to.match(/Updated <time dateTime="[^"]+">\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC<\/time>/)
            expect(itemListNames(section)[0]).to.match(/^Ender Dragon \(Epic → Legendary\): ~43\.2M profit · buy 1M/)
        })
    })

    // /bazaar is prerendered during the build (ISR), where the SSR fixtures may not apply yet, so this checks the
    // shape and not fixture numbers. Leaving out manipulated items is covered by tests/liveDataSummary.test.mjs.
    it('has the real top bazaar flips with a summary and their timestamp', () => {
        serverHtml('/bazaar').then(html => {
            expectNoPlaceholders(html)
            const section = summarySection(html)
            expect(section).to.contain('Top bazaar flips right now')
            expect(section).to.match(/buy [\d.]+[kMBT]? → sell [\d.]+[kMBT]? · ~[\d.]+[kMBT]?\/h profit · ~[\d.]+k? sales\/h/)
            expect(section).to.match(/Updated <time dateTime="[^"]+">\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC<\/time>/)
            const names = itemListNames(section)
            expect(names).to.have.length(3)
            // the blurred top card carries the same real item as the summary
            expectInPage(html, names[0].split(':')[0])
        })
    })

    it('has a minion summary with item names instead of tags', () => {
        serverHtml('/minions').then(html => {
            expect(html.includes('RAW_FISH:1</a>'), 'raw tag as product link text').to.equal(false)
            const section = summarySection(html)
            expect(section).to.contain('Best minions for coins per day right now')
            expect(section).to.contain('~270k coins/day per slot from Hemovibe · setup 31.9M · pays back in 118 days')
            expect(section).to.contain('from Raw Salmon, Raw Fish')
            expect(section).to.contain('from Ghast Tear')
            expect(section).to.contain('<time dateTime="2026-11-28T16:05:03.000Z">2026-11-28 16:05:03 UTC</time>')
            expect(itemListNames(section)).to.have.length(3)
        })
    })
})

describe('Premium nudge on the client', () => {
    it('still blurs the top Kat flips with the Premium message for visitors without Premium', () => {
        cy.visit('/kat')
        cy.get('.blur').should('have.length.at.least', 2).first().should('contain.text', 'Ender Dragon')
        cy.contains('The top 3 flips can only be seen with starter premium or better').should('be.visible')
    })

    it('names minion products in the calculator table', () => {
        cy.visit('/minions')
        cy.get('[data-cy="minion-ranking"] tr').eq(1).should('contain.text', 'Raw Salmon').and('not.contain.text', 'RAW_FISH')
    })
})
