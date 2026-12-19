import { Container } from 'react-bootstrap'
import Search from '../../components/Search/Search'
import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import Linkvertise from '../../components/Linkvertise/Linkvertise'

export default async function Page() {
    return (
        <>
            <Container>
                <Search />
                <h2 className="pageTitle">
                    Free Starter Premium
                </h2>
                <Linkvertise />
            </Container>
        </>
    )
}

export const metadata = getHeadMetadata(
    'Linkvertise & LootLabs',
    'Get Starter Premium for free',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/linkvertise')
)
