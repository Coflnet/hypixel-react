export {}

// Item pages of enchantment levels that come from the enchanting table (fixtures in test-fixtures/skyApi.ts):
// the server receives an empty price history for them, Cleave IV's history request fails instead.
describe('Enchanting-table enchantment item page', () => {
    let uncaughtErrors: string[]

    beforeEach(() => {
        uncaughtErrors = []
        cy.on('uncaught:exception', error => {
            uncaughtErrors.push(error.message)
            return false
        })
        cy.intercept('GET', '**/s.nitropay.com/**', '')
        cy.intercept('GET', '**/api/user/terms*', { required: false })
        cy.intercept('GET', '**/api/filter/options*', [])
        cy.intercept('GET', '**/api/item/price/ENCHANTMENT_*/history/*', [])
        cy.intercept('GET', '**/api/auctions/tag/ENCHANTMENT_*/**', [])
    })

    function expectNoPageError() {
        cy.contains('Unable to load this page').should('not.exist')
        cy.then(() => expect(uncaughtErrors, 'uncaught errors').to.deep.equal([]))
    }

    function expectPricePage() {
        cy.get('[data-testid="enchanting-table-info"]').should('not.exist')
        cy.contains('section[aria-label="Item FAQ"] h2', 'FAQ').should('be.visible')
    }

    it('explains Cleave V instead of showing empty price data', () => {
        cy.visit('/item/ENCHANTMENT_CLEAVE_5')
        cy.get('[data-testid="enchanting-table-info"]')
            .should('be.visible')
            .within(() => {
                cy.contains('h2', 'Cleave V comes from the enchanting table')
                cy.contains('not traded on the Auction House or the Bazaar')
                cy.contains(
                    'Cleave V costs 50 experience levels at the enchanting table, or about 38 once the Pufferfish III collection reward unlocks its 25% discount.'
                )
                cy.contains('Swords, Fishing Weapons, Longswords and Gauntlets')
            })
        cy.contains('No data found').should('not.exist')
        cy.get('section[aria-label="Item FAQ"]').should('not.exist')
        expectNoPageError()
    })

    it('shows the undiscounted cost of an enchantment no collection reward discounts', () => {
        cy.visit('/item/ENCHANTMENT_PROSECUTE_5')
        cy.get('[data-testid="enchanting-table-info"]')
            .should('be.visible')
            .within(() => {
                cy.contains('Prosecute V costs 50 experience levels at the enchanting table. No collection reward discounts it.')
                cy.contains('25%').should('not.exist')
            })
        expectNoPageError()
    })

    it('renders an item without any price data that the enchanting table does not offer', () => {
        // the table offers Looting up to III, so Looting IV keeps the normal price page
        cy.visit('/item/ENCHANTMENT_LOOTING_4')
        cy.contains('No data found').should('be.visible')
        expectPricePage()
        expectNoPageError()
    })

    it('keeps the active-auction view of a table enchantment', () => {
        cy.visit('/item/ENCHANTMENT_CLEAVE_5?range=active')
        expectPricePage()
    })

    it('keeps the price page when the price history failed to load', () => {
        cy.visit('/item/ENCHANTMENT_CLEAVE_4')
        expectPricePage()
    })
})
