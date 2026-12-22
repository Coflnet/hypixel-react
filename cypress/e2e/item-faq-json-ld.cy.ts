import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ItemFAQ from '../../components/ItemFAQ/ItemFAQ'

describe('Item FAQ structured data', () => {
    it('does not let an item name close the JSON-LD script element', () => {
        // Regression: GENERALS_ARMOR_OF_THE_RESISTANCE_CHESTPL had this name and the FAQ JSON-LD let it run as a script.
        const name = "</script><script>window.w14||alert(window.w14='proof')</script>"
        const html = renderToStaticMarkup(
            createElement(ItemFAQ, {
                item: { name, tag: 'GENERALS_ARMOR_OF_THE_RESISTANCE_CHESTPL' } as any,
                tag: 'GENERALS_ARMOR_OF_THE_RESISTANCE_CHESTPL',
                range: 'day',
                prices: [],
                isBazaar: false
            })
        )

        const doc = new DOMParser().parseFromString(html, 'text/html')
        const scripts = doc.querySelectorAll('script')
        expect(scripts).to.have.length(1)
        expect(scripts[0].getAttribute('type')).to.equal('application/ld+json')
        const data = JSON.parse(scripts[0].textContent as string)
        expect(JSON.stringify(data)).to.contain(name)
    })
})
