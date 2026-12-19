import Link from 'next/link'
import { getDocs } from './lib'
import Search from '../../components/Search/Search'

export default async function WikiLayout({ children }: { children: React.ReactNode }) {
    const docs = await getDocs()
    return (
        <div className="container mt-4">
            <div className="row">
                <Search />
                {/* phones show the document first, the list of all documents follows below it */}
                <div className="col-md-3 order-2 order-md-1">
                    <nav className="nav flex-column">
                        {docs.map(doc => (
                            <Link key={doc.slug} href={`/wiki/${doc.slug}`} legacyBehavior>
                                <a className="nav-link">{doc.title || doc.slug.replace(/-/g, ' ')}</a>
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="col-md-9 order-1 order-md-2">{children}</div>
            </div>
        </div>
    )
}
