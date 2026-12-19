import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import Search from '../../components/Search/Search'
import { Container } from 'react-bootstrap'
import TradingOverview from '../../components/TradingOverview/TradingOverview'

export default async function Page() {
    return (
        <>
            <Container>
                <Search />
                <h2 className="pageTitle">
                    <span>Trading (WIP - Please report bugs)</span>
                </h2>
                <TradingOverview />
            </Container>
        </>
    )
}

export const metadata = getHeadMetadata(
    'Trading',
    'Create and manage Hypixel SkyBlock item trades. Connect with other players, set up wanted items, and find trading partners for efficient item exchanges in the SkyBlock community.',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/trade')
)
