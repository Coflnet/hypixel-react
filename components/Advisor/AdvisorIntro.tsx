import Link from 'next/link'
import { JsonLd } from '../JsonLd/JsonLd'

const PLAN_PARTS = [
    {
        title: 'Collect and restart',
        text: 'See when your Forge, Kat pet upgrade, Composter and minions need attention, and what to start in a free slot.'
    },
    {
        title: 'Best active task',
        text: 'Get the money making method that fits your player, with its estimated coins per hour, steps and alternatives.'
    },
    {
        title: 'Use every slot',
        text: 'Find free Bazaar order, Auction House and minion slots, and pick a pet to level while you work.'
    },
    {
        title: 'Garden and bank',
        text: 'Get reminded of Garden visitors worth serving, Greenhouse mutations and your next bank interest.'
    },
    {
        title: 'Worthwhile upgrades',
        text: 'Compare gear, enchants and unlocks by cost and estimated payback time. This part requires Premium+.'
    }
]

const FAQ = [
    {
        question: 'How does the SkyBlock Advisor know what I should do next?',
        answer: 'The SkyCofl mod sends your player data while you play Hypixel SkyBlock. The advisor combines it with current Bazaar and Auction House prices and ranks what you can do now by estimated profit.'
    },
    {
        question: 'What do I need to use it?',
        answer: 'You need the SkyCofl mod, a verified Minecraft account and Premium. Advice on gear, enchants and unlocks requires Premium+.'
    },
    {
        question: 'Can I use the advisor in game?',
        answer: 'Yes. Run /cofl optimize in the SkyCofl mod to open your plan in chat. Current mod versions also show the next step on your screen.'
    },
    {
        question: 'Can I hide recommendations I don’t want?',
        answer: 'Yes. You can snooze or hide a single recommendation or a whole category, on the website and in game, and restore it at any time.'
    }
]

const FAQ_JSON_LD = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
}

/** What the advisor does, for visitors who are not signed in and for search engines. */
export function AdvisorIntro() {
    return (
        <>
            <JsonLd data={FAQ_JSON_LD} />
            <section className="mt-4">
                <h2 className="h4">A Hypixel SkyBlock profit plan for your own player</h2>
                <p>
                    What should you do next in SkyBlock to make coins? The advisor looks at your gear, slots and running timers and turns them into a short plan,
                    from quick checks to the best <Link href="/tasks">money making method</Link> for your next hour.
                </p>
                <ul>
                    {PLAN_PARTS.map(part => (
                        <li key={part.title} className="mb-2">
                            <strong>{part.title}:</strong> {part.text}
                        </li>
                    ))}
                </ul>
                <p>
                    The advisor is part of <Link href="/premium">SkyCofl Premium</Link> and needs the <Link href="/mod">SkyCofl mod</Link>. The{' '}
                    <Link href="/tasks">list of money making methods</Link> with live coins per hour is free.
                </p>
            </section>
            <section className="mt-4">
                <h2 className="h4">Questions about the advisor</h2>
                {FAQ.map(item => (
                    <div key={item.question} className="mb-3">
                        <h3 className="h6">{item.question}</h3>
                        <p className="mb-0">{item.answer}</p>
                    </div>
                ))}
            </section>
        </>
    )
}
