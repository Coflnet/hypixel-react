import { Container } from 'react-bootstrap'
import Search from '../../../components/Search/Search'
import { getHeadMetadata, getCanonicalUrl } from '../../../utils/SSRUtils'
import Link from 'next/link'

export default async function Page() {
    return (
        <>
            <Container>
                <Search />
                <h2 className="pageTitle">
                    Ad task successful
                </h2>
                <hr />
                <p>You successfully completed the ad task. You received the reward and can close this page now :).</p>
                <p>
                    If you want access for longer consider supporting us directly by <Link href="/premium?tier=premium">buying a premium tier</Link>
                </p>
            </Container>
        </>
    )
}

export const metadata = getHeadMetadata(
    'Ad reward',
    'Ad task successful',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/linkvertise/success')
)
