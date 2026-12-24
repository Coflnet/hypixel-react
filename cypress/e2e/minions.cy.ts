const ranking = (name: string, coinsPerDay: number, storageLimited: boolean) => ({
    minions: [
        {
            name,
            tier: 11,
            coinsPerDay,
            experiencePerDay: 2400,
            setupCost: 1200000,
            paybackDays: 4,
            secondsBetweenHarvests: 30,
            hoursToFill: storageLimited ? 48 : 1000,
            storageLimited,
            compacted: true,
            missingRequirements: [],
            unpricedIngredients: [],
            productTags: ['COBBLESTONE'],
            itemPages: ['https://sky.coflnet.com/item/COBBLESTONE']
        }
    ],
    generatedAt: '2026-08-24T12:00:00Z'
})

describe('Minion calculator', () => {
    it('opens a basic ranking from the guide with the selected schedule and goal', () => {
        cy.viewport(375, 812)
        cy.visit('/guides')
        cy.get('a[href="/guides/minions"]').first().click()
        cy.contains('h1', 'Minion Guide').should('be.visible')
        cy.contains('article .lead a', 'Minion Calculator').should('be.visible').and('have.attr', 'href', '/minions')
        cy.get('a[href="#skyblock-0-28"]').click()
        cy.get('#skyblock-0-28').should('be.visible').and('contain.text', '0.28')
        cy.get('#offlineHours').clear().type('8')
        cy.get('#objective').select('Skill XP per day')
        cy.contains('button', 'Open Minion Calculator').click()
        cy.location('pathname').should('eq', '/minions')
        cy.get('#offlineHours').should('have.value', '8')
        cy.get('#objective').should('have.value', 'experience')
        cy.get('#compaction').should('not.be.checked')
        cy.contains('p a[href="/guides/minions"]', 'Minion Guide').should('be.visible')
    })

    it('sends the installed slots and shows gains, costs and same-tier alternatives', () => {
        cy.viewport(375, 812)
        cy.intercept('POST', '**/api/minions/evaluate', {
            setups: [
                {
                    known: true,
                    name: 'Chicken Minion',
                    tier: 2,
                    coinsPerHour: 1200,
                    hoursToFill: 1.54,
                    storageLimited: true,
                    options: [
                        {
                            tag: 'ENCHANTED_HOPPER',
                            name: 'Enchanted Golden Hopper',
                            replaces: 'BUDGET_HOPPER',
                            deltaCoinsPerHour: 100,
                            itemCost: 2000,
                            paybackHours: 20
                        },
                        { tag: 'CATALYST', name: 'Catalyst', deltaCoinsPerHour: 20, itemCost: 300, recurring: true }
                    ],
                    replacements: [{ name: 'Ghast Minion', cost: 4000, costIsFloor: true, deltaCoinsPerHour: 200, paybackHours: 20 }]
                }
            ]
        }).as('evaluate')
        cy.visit('/minions?offlineHours=8&limit=100')
        cy.get('#limit').should('have.value', '100')
        cy.contains('[role="tab"]', 'Suggest upgrades').click()
        cy.get('#awayHours').should('have.value', '8')
        cy.get('#generator').select('Chicken Minion')
        cy.get('#tier').select('2')
        cy.get('#fuel').select('Enchanted Lava Bucket')
        cy.get('#upgrade1').select('Super Compactor 3000')
        cy.get('#upgrade2').select('Enchanted Egg')
        cy.get('#shipping').select('Golden Hopper')
        cy.contains('button', 'Find upgrades').click()
        cy.wait('@evaluate')
            .its('request.body')
            .should('deep.equal', {
                awayHours: 8,
                setups: [
                    {
                        id: 'current',
                        generatorTag: 'CHICKEN_GENERATOR',
                        tier: 2,
                        fuel: 'ENCHANTED_LAVA_BUCKET',
                        upgrades: ['SUPER_COMPACTOR_3000', 'ENCHANTED_EGG'],
                        shipping: 'BUDGET_HOPPER'
                    }
                ]
            })
        cy.contains('1,200 coins/hour').should('be.visible')
        cy.contains('tr', 'Replaces Golden Hopper').should('contain.text', '+100').and('contain.text', '20 h')
        cy.contains('tr', 'Catalyst').should('contain.text', '300 per refill')
        cy.contains('summary', 'Compare other minions').click()
        cy.contains('details li', 'Ghast Minion').should('contain.text', 'at least 4,000')
        cy.get('#generator').select('Sponge Minion')
        cy.get('#tier option').should('have.length', 11)
        cy.contains('1,200 coins/hour').should('not.exist')
    })

    it('preserves a setup on retry and suppresses unreliable figures', () => {
        let attempts = 0
        cy.intercept('POST', '**/api/minions/evaluate', request => {
            if (++attempts === 1) return request.reply({ statusCode: 503, body: 'Unavailable' })
            if (attempts === 2) return request.reply({ setups: [{ known: true, unreliableFigure: true, coinsPerHour: 0 }] })
            request.reply({
                setups: [{ known: true, name: 'Cobblestone Minion', tier: 1, coinsPerHour: 25, unpricedFuel: true, unknownItems: ['SOLAR_PANEL'] }]
            })
        })
        cy.visit('/minions?offlineHours=2976')
        cy.contains('[role="tab"]', 'Suggest upgrades').click()
        cy.get('#awayHours').should('have.value', '').type('0.5')
        cy.get('#upgrade1').select('Lazulian Brain')
        cy.contains('button', 'Find upgrades').click()
        cy.contains('Could not load upgrade prices').should('be.visible')
        cy.get('#upgrade1').should('have.value', 'LAZULIAN_BRAIN')
        cy.contains('button', 'Find upgrades').click()
        cy.contains('No reliable estimate').should('be.visible')
        cy.contains('0 coins/hour').should('not.exist')
        cy.get('#fuel').select('Solar Panel')
        cy.contains('button', 'Find upgrades').click()
        cy.contains('The current fuel price is missing').should('be.visible')
        cy.contains('Check Solar Panel').should('be.visible')
    })

    it('lists a repeated unpriced ingredient once', () => {
        const [minion] = ranking('Revenant Minion', 900000, false).minions
        cy.intercept('GET', '**/api/minions/best*', {
            ...ranking('', 0, false),
            minions: [{ ...minion, unpricedIngredients: ['1x Wooden Sword', '1x Wooden Pickaxe', '1x Wooden Sword'] }]
        }).as('bestMinions')
        cy.visit('/minions')
        cy.contains('button', 'Collect daily').click()
        cy.wait('@bestMinions')
        cy.contains('[data-cy=minion-ranking] div', 'Unpriced:').should('have.text', 'Unpriced: 2x Wooden Sword, 1x Wooden Pickaxe')
    })

    it('normalizes a fractional result limit from the URL', () => {
        cy.visit('/minions?limit=1.5')
        cy.get('#limit').should('have.value', '1')
    })

    it('changes the ranking when the collection interval changes', () => {
        cy.intercept('GET', '**/api/minions/best*', request => {
            const url = new URL(request.url)
            const hours = Number(url.searchParams.get('offlineHours'))
            request.reply(hours === 100 ? ranking('Long Interval Minion', 250000, true) : ranking('Daily Minion', 900000, false))
        }).as('bestMinions')

        cy.visit('/minions')
        cy.get('#offlineHours').clear()
        cy.get('#offlineHours').type('24')
        cy.contains('button', 'Calculate ranking').click()
        cy.wait('@bestMinions').its('request.query.offlineHours').should('equal', '24')
        cy.get('[data-cy="minion-ranking"] tr').first().should('contain.text', 'Daily Minion')

        cy.get('#offlineHours').clear()
        cy.get('#offlineHours').type('100')
        cy.contains('button', 'Calculate ranking').click()
        cy.wait('@bestMinions').its('request.query.offlineHours').should('equal', '100')
        cy.get('[data-cy="minion-ranking"] tr').first().should('contain.text', 'Long Interval Minion').and('contain.text', 'Fills before collection')
    })
})
