import { getMayorFixtures } from '../../test-fixtures/mayor'

describe('Mayor elections', () => {
    it('links to the election tracker from Home and the Minion Calculator', () => {
        for (const route of ['/', '/minions']) {
            cy.request(route).then(({ body }) => {
                const page = new DOMParser().parseFromString(body, 'text/html')
                expect(page.querySelector('a[href="/mayor"]')?.textContent).to.match(/mayor/i)
            })
        }
    })

    it('uses mobile site search to open Mayor Flips and then Bazaar Flips', () => {
        cy.viewport('iphone-8')
        cy.intercept('GET', '**/newItems/**', [])
        cy.intercept('GET', '**/api/item/search/mayor*', [])
        cy.intercept('GET', '**/api/search/mayor*', { body: [], delay: 3000 })
        cy.intercept('GET', '**/api/item/search/bz*', [])
        cy.intercept('GET', '**/api/search/bz*', [])
        cy.visit('/')
        cy.get('[placeholder="Search player/item"]').click().type('mayor flips{enter}')
        cy.location('pathname').should('equal', '/mayor')
        cy.location('hash').should('equal', '#mayor-flips')
        cy.contains('#mayor-flips h2', 'Mayor flips').should('be.visible')

        cy.get('[placeholder="Search player/item"]').click().type('bz{enter}')
        cy.location('pathname').should('equal', '/bazaar')
        cy.contains('h1', 'Bazaar Flips').should('be.visible')
    })

    it('serves the current and previous mayors, election schedule, and item links in the initial response', () => {
        const { schedule, elections } = getMayorFixtures(Date.now())
        const [previous, current] = elections

        cy.request('/mayor').then(({ body, status }) => {
            expect(status).to.equal(200)
            const page = new DOMParser().parseFromString(body, 'text/html')
            const sectionWithHeading = (heading: string) => Array.from(page.querySelectorAll('h2'))
                .find(element => element.textContent === heading)?.closest('section')

            expect(page.title).to.contain('Diana is the current Hypixel SkyBlock mayor')
            expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).to.match(/\/mayor$/)
            const currentSection = sectionWithHeading('Current mayor')
            expect(currentSection?.textContent).to.contain('Diana').and.contain('Minister · Cole')
            expect(currentSection?.querySelector('a')?.getAttribute('href')).to.equal(`/mayor/${current.year}`)
            const previousSection = sectionWithHeading('Previous mayor')
            expect(previousSection?.textContent).to.contain('Marina')
            expect(previousSection?.textContent).to.contain('Left office')
            expect(previousSection?.querySelector('time')?.getAttribute('datetime')).to.equal(previous.end)
            expect(previousSection?.querySelector('a')?.getAttribute('href')).to.equal(`/mayor/${previous.year}`)

            const nextSection = sectionWithHeading('Next mayor')
            expect(nextSection?.textContent).to.contain(schedule.isOpen ? 'Marina' : 'Undecided')
            if (schedule.isOpen) expect(nextSection?.textContent).to.contain('66.7% of the public vote')
            const times = Array.from(page.querySelectorAll('time'), element => element.getAttribute('datetime'))
            for (const date of [schedule.lastClosedAt, schedule.nextOpensAt, schedule.inaugurationAt]) {
                expect(times).to.include(new Date(date).toISOString())
            }
            expect(page.querySelector('a[href="/item/GRIFFIN_FEATHER"]')?.textContent).to.equal('Griffin Feather')
            expect(page.querySelector('a[href="/mayor#mayor-flips"]') !== null).to.equal(true)
            expect(page.querySelector('#mayor-flips') !== null).to.equal(true)
        })
    })

    it('shows relative election times first, local times second, and UTC on hover', () => {
        const { schedule } = getMayorFixtures(Date.now())
        cy.clock(schedule.closesAt - 46 * 3_600_000, ['Date', 'setInterval', 'clearInterval'])
        cy.visit('/mayor')
        cy.contains('h2', 'Previous mayor').closest('section').find('time').should($time => {
            const iso = $time.attr('datetime')!
            const utc = iso.slice(0, 16).replace('T', ' ') + ' UTC'
            const local = new Date(iso).toLocaleString(undefined, {
                day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
            })
            expect($time.attr('title')).to.equal(utc)
            expect($time.text()).to.match(/^(?:[\ddhm ]+ ago|just now) \(/)
            expect($time.text()).to.include(`(${local})`)
        })
        cy.contains('dt', 'Voting closes').next().find('time').should($time => {
            expect($time.text()).to.match(/^in 1d 22h \(/)
        })
        cy.tick(60_000)
        cy.contains('dt', 'Voting closes').next().find('time').should('contain.text', 'in 1d 21h (')
        cy.get('main time').each($time => {
            expect($time.attr('title')).to.match(/ UTC$/)
        })
    })

    it('filters the archive and opens a year with its own results and metadata', () => {
        const { elections: [previous, current] } = getMayorFixtures(Date.now())
        cy.visit('/mayor/all')
        cy.contains('h1', 'Mayor election history')
        cy.get('link[rel="canonical"]').should('have.attr', 'href').and('match', /\/mayor\/all$/)
        cy.get('tbody tr').should('have.length', 2).first().should('contain.text', 'Diana')
        cy.get('tbody tr').first().find('time').should('have.attr', 'title').and('match', / UTC$/)

        cy.get('input[type="search"]').type('marina')
        cy.get('tbody tr').should('have.length', 1).and('contain.text', 'Marina')
        cy.get('input[type="search"]').clear().type(`year ${current.year}`)
        cy.get('tbody tr').should('have.length', 1).and('contain.text', 'Diana')
        cy.get('input[type="search"]').clear().type('unknown mayor')
        cy.contains('No recorded elections match')
        cy.get('input[type="search"]').clear()
        cy.contains('tbody a', `Year ${previous.year}`).click()

        cy.location('pathname').should('equal', `/mayor/${previous.year}`)
        cy.contains('h1', `Year ${previous.year} mayor election`)
        cy.title().should('contain', `Marina won the Year ${previous.year} mayor election`)
        cy.get('link[rel="canonical"]').should('have.attr', 'href').and('match', new RegExp(`/mayor/${previous.year}$`))
        cy.contains('dt', 'Term starts').next().find('time').should('have.attr', 'datetime', previous.start)
        cy.contains('dt', 'Term ends').next().find('time').should('have.attr', 'datetime', previous.end)
        cy.contains('dt', 'Term ends').next().find('time').should('have.attr', 'title').and('match', / UTC$/)
        cy.contains('dt', 'Fishing Festival')
        cy.contains('dd', ' Double Hook Chance').should('be.visible').then($perk => {
            expect(getComputedStyle($perk[0]).fontFamily).to.contain('SkyBlock Symbols')
            return $perk[0].ownerDocument.fonts.load('16px "SkyBlock Symbols"', '').then(faces => {
                expect(faces).to.have.length(1)
                expect(faces[0].status).to.equal('loaded')
            })
        })
        cy.contains('summary', 'Marina · 1,500 votes')
    })

    it('navigates between adjacent recorded elections', () => {
        const { elections: [previous, current] } = getMayorFixtures(Date.now())
        cy.visit(`/mayor/${current.year}`)
        cy.contains('a', 'Previous election').should('have.attr', 'href', `/mayor/${previous.year}`).click()
        cy.location('pathname').should('equal', `/mayor/${previous.year}`)
        cy.contains('h1', `Year ${previous.year} mayor election`)
        cy.contains('a', 'Previous election').should('not.exist')
        cy.contains('a', 'Next election').should('have.attr', 'href', `/mayor/${current.year}`).click()
        cy.location('pathname').should('equal', `/mayor/${current.year}`)
        cy.contains('h1', `Year ${current.year} mayor election`)
    })

    it('opens the active election preview from the most recent result', () => {
        const { schedule, elections: [, current] } = getMayorFixtures(Date.now())
        const previewPath = `/mayor/${schedule.electionYear}`
        cy.visit(`/mayor/${current.year}`)
        cy.contains('a', 'Next election').should('have.attr', 'href', previewPath).click()
        cy.location('pathname').should('equal', previewPath)
        cy.contains('h1', `Year ${schedule.electionYear} mayor election`)
        cy.contains('Election preview').should('be.visible')
        cy.contains('a', 'Previous election').should('have.attr', 'href', `/mayor/${current.year}`)
        cy.contains('a', 'Next election').should('not.exist')
        if (schedule.isOpen) {
            cy.contains('summary', 'Marina · 1,200 votes')
            cy.contains('summary', 'Cole · 600 votes')
            cy.get('main').should('contain.text', '66.7%')
        } else {
            cy.get(`time[datetime="${new Date(schedule.opensAt).toISOString()}"]`).should('be.visible')
        }
    })

    it('returns not-found responses for invalid, future, and unrecorded years', () => {
        const { schedule } = getMayorFixtures(Date.now())
        cy.request({ url: '/mayor/999999', headers: { 'User-Agent': 'Twitterbot' }, failOnStatusCode: false })
            .its('status').should('equal', 404)
        cy.request({ url: `/mayor/${schedule.electionYear + 1}`, headers: { 'User-Agent': 'Twitterbot' }, failOnStatusCode: false })
            .its('status').should('equal', 404)
        cy.request({ url: '/mayor/1', headers: { 'User-Agent': 'Twitterbot' }, failOnStatusCode: false })
            .its('status').should('equal', 404)
    })
})
