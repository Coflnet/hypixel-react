// cypress/integration/item.spec.js
describe('Item page', () => {
    it('keeps an explicit unique id but does not restore it on another item', () => {
        const uid = '545B9A50089A'
        cy.intercept('GET', '**/api/filter/options*', [
            { name: 'UId', options: ['000000000000', 'ffffffffffff'], type: 33, longType: 'EQUAL, RANGE' }
        ])
        cy.intercept('GET', '**/api/mayor*', [])
        cy.intercept('GET', '**/api/item/price/*/history/*', request => {
            if (request.query.UId) {
                expect(request.query.UId).to.equal(uid)
                return request.reply([])
            }
            request.reply([{ avg: 100, min: 90, max: 110, volume: 1, time: '2026-12-01T00:00:00Z' }])
        })
        cy.visit(`/item/HYPERION?range=month&UId=${uid}`)
        cy.contains('No sales matched these filters').should('be.visible')
        cy.contains('b', 'Avg Price:').parent().should('not.contain', '0 Coins')
        cy.visit('/item/STING?range=month')
        cy.contains('b', 'Avg Price:').parent().should('contain', '100 Coins')
        cy.location('search').should('not.include', 'UId')
        cy.visit(`/item/STING?range=month&UId=${uid}`)
        cy.contains('No sales matched these filters').should('be.visible')
        cy.contains('button', 'Clear filters').click()
        cy.contains('b', 'Avg Price:').parent().should('contain', '100 Coins')
        cy.location('search').should('not.include', 'UId')
    })

    it('retries failed price history with the same range and filters', () => {
        cy.intercept('GET', '**/api/filter/options*', [{ name: 'Stars', options: ['0', '15'], type: 48, longType: 'NUMERICAL, RANGE' }])
        cy.intercept('GET', '**/api/item/price/STING/history/month*', { statusCode: 503, body: {} })
        cy.visit('/item/STING?range=month&Stars=3-3')
        cy.contains('Could not load price history').should('be.visible')
        cy.intercept('GET', '**/api/item/price/STING/history/month*', []).as('retryHistory')
        cy.contains('button', /^Retry$/).click()
        cy.wait('@retryHistory').its('request.query.Stars').should('eq', '3-3')
        cy.contains('No sales matched these filters').should('be.visible')
    })

    it('opens item with sharpness 5', () => {
        cy.intercept('GET', '**/api/auctions/tag/ASPECT_OF_THE_DRAGON/recent/overview*', [{
            uuid: '11111111111141118111111111111111',
            seller: 'b56f36a615e04380b042de1bf6c577d6',
            playerName: 'Fixture seller',
            price: 50000,
            end: '2022-09-18T23:08:56Z'
        }]).as('recentSales')
        cy.visit('/item/ASPECT_OF_THE_DRAGON')
        cy.wait('@recentSales')
        cy.contains('Add Filter').click()
        cy.get('input[placeholder="Add filter"]').type('shar')
        cy.contains('a', /sharpness/i).click()
        cy.get('form').contains(/SharpnessNone1234567Please fill the filter or remove it/i).find('input').type('5')
        cy.contains(/ended.*ago/i).click()
        cy.url().should('match', /.*\/auction\/.*/i)
        cy.contains('Sharpness 5').should('be.visible')
    })

    it('sends item filters as top-level price history query parameters', () => {
        cy.intercept('GET', '**/api/item/price/HYPERION/history/day*', request => {
            if (new URL(request.url).searchParams.has('StartingBid')) {
                request.alias = 'filteredPriceHistory'
            }
        })
        cy.visit('/item/HYPERION?StartingBid=%3C60m')

        cy.wait('@filteredPriceHistory').then(({ request }) => {
            let params = new URL(request.url).searchParams
            expect(params.get('StartingBid')).to.equal('<60m')
            expect(params.has('filters')).to.equal(false)
        })
    })
})
