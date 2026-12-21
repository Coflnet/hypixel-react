describe('Auction page', () => {

    it('finishes rendering an unavailable auction instead of hanging on the API error', () => {
        cy.request({
            url: '/auction/00000000000040008000000000000000',
            timeout: 10000
        }).then(response => {
            expect(response.status).to.equal(200)
            expect(response.body).to.include('Auction Not Found')
        })
    })

    it('contains relevant information', () => {
        cy.visit('/auction/73137bc47df84d31a9d8b010078ada0f')
        cy.contains('div', 'Category:').parent().within(() => {
            cy.contains('Misc').should('be.visible')
        })
        cy.contains('div', 'Reforge:').parent().within(() => {
            cy.contains('None').should('be.visible')
        })
        cy.contains('div', 'Auction Created:').should('be.visible')
        cy.contains('div', 'Item Created:').should('be.visible')
        cy.contains('div', 'Enchantments:').parent().within(() => {
            cy.contains('None').should('be.visible')
        })
        cy.contains('div', 'Captured Player:').should('be.visible')
        cy.contains('4819c569b116').should('be.visible')
        cy.contains('div', 'Soul Durability:').parent().within(() => {
            cy.contains('11').should('be.visible')
        })
        cy.contains('div', 'Whitelisted').should('be.visible')
        cy.contains('h6', 'Starting bid: 10 Coins').should('be.visible')
        cy.get('.list-group>a').first().click()
        cy.location('pathname').should('eq', '/player/0ae0f0282ee846fea7b1606a9fdf5128')
    })

    it('shows a standalone base item cost without an expandable breakdown', () => {
        cy.intercept('POST', '**/api/mod/pricing/breakdown', [{
            craftPrice: [{ itemTag: 'CAKE_SOUL', attribute: null, count: 1, price: 1000, formattedReson: 'Base Item price' }]
        }]).as('craftCost')
        cy.visit('/auction/73137bc47df84d31a9d8b010078ada0f')
        getRequestedItem().its('tag').should('equal', 'CAKE_SOUL')
        cy.get('a[href="/item/CAKE_SOUL"]').should('be.visible')
        cy.get('[data-testid="auction-craft-cost"]').within(() => {
            cy.contains('.badge', 'Base Item Cost:').should('be.visible')
            cy.get('button, li').should('not.exist')
            cy.contains('span[tabindex="0"]', /1[.,]000 Coins/).focus()
        })
        cy.get('[role="tooltip"]').should('contain.text', 'Prices from')
    })

    it('loads the craft cost and lists its parts', () => {
        const hotPotatoBook = { itemTag: 'HOT_POTATO_BOOK', attribute: 'hpc', count: 1, price: 50 }
        cy.intercept('POST', '**/api/mod/pricing/breakdown', [{
            craftPrice: [
                { itemTag: 'ASPECT_OF_THE_DRAGON', attribute: null, count: 1, price: 1000, formattedReson: 'Base Item price' },
                hotPotatoBook,
                hotPotatoBook,
                { itemTag: 'FLAWLESS_SAPPHIRE_GEM', attribute: 'unlocked_slots', count: 4, price: 400 },
                { itemTag: null, attribute: 'unlocked_slots', count: 1, price: 7 },
                { itemTag: 'ENCHANTMENT_SHARPNESS_5', attribute: 'enchant_sharpness', count: 1, price: 300 },
                { itemTag: 'WITHER_BLOOD', attribute: null, count: 1, price: 0 },
                { itemTag: '', attribute: null, count: 1, price: 0 }
            ]
        }]).as('craftCost')
        cy.visit('/auction/11111111111141118111111111111111')
        cy.contains('.badge', 'Reforge:').should('be.visible')
        cy.contains('.badge', 'Craft Cost:').should('be.visible')
        getRequestedItem().should(item => {
            expect(item.tag).to.equal('ASPECT_OF_THE_DRAGON')
            expect(item.enchantments).to.deep.equal({ sharpness: 5 })
        })
        // a price already includes its count, so the four gems add 400
        cy.get('[data-testid="auction-craft-cost"]').within(() => {
            cy.contains('button', /^1[.,]807 Coins \(incomplete\)$/).should('have.attr', 'aria-expanded', 'false').click()
            cy.get('li').should('have.length', 6)
            cy.contains('li', 'Wither Blood').should('contain', 'No price known')
            cy.contains('li', 'Enchantment Sharpness 5').should('contain', '300 Coins')
            cy.contains('li', '2x Hot Potato Book').should('contain', '100 Coins')
            cy.contains('li', '4x Flawless Sapphire Gem').should('contain', '400 Coins')
            cy.contains('li', 'Unlocked Slots').should('contain', '7 Coins').find('a').should('not.exist')
            cy.contains('a', 'Aspect of the Dragon').should('have.attr', 'href', '/item/ASPECT_OF_THE_DRAGON')
        })
    })

    it('requests the craft cost with the creation date, reforge and tier missing in the nbt data', () => {
        cy.intercept('POST', '**/api/mod/pricing/breakdown', [{ craftPrice: [] }]).as('craftCost')
        cy.visit('/auction/73137bc47df84d31a9d8b010078ada0f')
        cy.contains('.badge', 'Craft Cost:').should('be.visible')
        getRequestedItem().its('extraAttributes').should('include', {
            soul_durability: '11',
            timestamp: Date.UTC(2022, 1, 23, 23, 28),
            modifier: 'none',
            tier: 'MYTHIC'
        })
    })

    it('labels an enchanting table enchantment instead of counting it as a missing price', () => {
        cy.intercept('POST', '**/api/mod/pricing/breakdown', [{
            craftPrice: [
                { itemTag: 'ASPECT_OF_THE_DRAGON', attribute: null, count: 1, price: 1000, formattedReson: 'Base Item price' },
                { itemTag: 'ENCHANTMENT_SHARPNESS_5', attribute: null, count: 1, price: 0 },
                { itemTag: 'HOT_POTATO_BOOK', attribute: 'hpc', count: 1, price: 50 }
            ]
        }])
        cy.visit('/auction/11111111111141118111111111111111')
        cy.get('[data-testid="auction-craft-cost"]').within(() => {
            cy.contains('button', /^1[.,]050 Coins$/).click()
            cy.get('li').should('have.length', 3)
            cy.get('li').eq(1).should('contain', 'Enchanting table (30 XP levels)').and('not.contain', 'No price known').and('not.contain', 'Coins')
        })
    })

    it('shows no craft cost total when the base item has no price', () => {
        cy.intercept('POST', '**/api/mod/pricing/breakdown', [{
            craftPrice: [
                { itemTag: 'CAKE_SOUL', attribute: null, count: 1, price: 20000000000, formattedReson: 'Base Item price' },
                { itemTag: 'HOT_POTATO_BOOK', attribute: 'hpc', count: 1, price: 50 }
            ]
        }])
        cy.visit('/auction/73137bc47df84d31a9d8b010078ada0f')
        cy.contains('.badge', 'Craft Cost:').should('be.visible')
        cy.get('[data-testid="auction-craft-cost"]').should('contain', 'Not available').find('button').should('not.exist')
    })
})

function getRequestedItem() {
    return cy.wait('@craftCost').its('request.body').then(body => (typeof body === 'string' ? JSON.parse(body) : body)[0])
}
