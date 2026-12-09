import type { Metadata } from 'next'
import { Container } from 'react-bootstrap'
import ArchiveExports from '../../components/ArchiveExports/ArchiveExports'
import Search from '../../components/Search/Search'
import { getCanonicalUrl, getHeadMetadata } from '../../utils/SSRUtils'

export default function Page() {
    return (
        <Container>
            <Search />
            <h2>Your Exports</h2>
            <hr />
            <ArchiveExports />
        </Container>
    )
}

const headMetadata = getHeadMetadata(
    'Your Exports',
    'Download the auction archive exports you started on SkyCofl. Finished exports stay available for 7 days.',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/exports')
)

// personal page: nothing to index
export const metadata: Metadata = { ...headMetadata, robots: { index: false, follow: false } }
