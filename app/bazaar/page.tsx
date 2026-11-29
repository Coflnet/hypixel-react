import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import NavBar from '../../components/NavBar/NavBar'
import { Container } from 'react-bootstrap'
import { getGetApiFlipBazaarSpreadQueryKey, getGetApiFlipBazaarSpreadQueryOptions } from '../../api/_generated/skyApi'
import { BazaarFlips } from '../../components/BazaarFlips/BazaarFlips'
import { getQueryClient } from '../../utils/QueryUtils'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { BottomBanner } from '../../components/BottomBanner/BottomBanner'
import { ToolLandingSeo } from '../../components/Seo/ToolLandingSeo'
import { toolLandingSeoContent } from '../../components/Seo/toolLandingSeoContent'
import { LiveDataSummary } from '../../components/LiveDataSummary/LiveDataSummary'
import { getLatestBazaarTimestamp, summarizeBazaarFlips } from '../../utils/LiveDataSummary'
import { GeneratedApiResponse, hasSuccessfulArrayResponse } from '../../utils/GeneratedApiResponseUtils'
import type { SpreadFlip } from '../../api/_generated/skyApi.schemas'

const seoContent = toolLandingSeoContent.bazaar

export default async function Page() {
    const queryClient = getQueryClient()
    await queryClient.prefetchQuery(getGetApiFlipBazaarSpreadQueryOptions())
    const flips = getPrefetchedFlips(queryClient.getQueryData<GeneratedApiResponse>(getGetApiFlipBazaarSpreadQueryKey()))
    return (
        <>
            <Container>
                <NavBar />
                <h1>Bazaar Flips</h1>
                <hr />
                <HydrationBoundary state={dehydrate(queryClient)}>
                    <BazaarFlips />
                </HydrationBoundary>
                <ToolLandingSeo content={seoContent} />
                <LiveDataSummary
                    title="Top bazaar flips right now"
                    listName="Highest profit per hour Hypixel SkyBlock bazaar flips right now"
                    entries={summarizeBazaarFlips(flips)}
                    updatedAt={getLatestBazaarTimestamp(flips) ?? new Date()}
                    note="Items flagged as possibly manipulated are left out of this summary."
                />
            </Container>
            <BottomBanner />
        </>
    )
}

function getPrefetchedFlips(response: GeneratedApiResponse | undefined): SpreadFlip[] {
    return hasSuccessfulArrayResponse<SpreadFlip>(response) ? response.data : []
}

export const metadata = getHeadMetadata(
    seoContent.metadataTitle,
    seoContent.metadataDescription,
    undefined,
    ['bazaar', 'flips', 'hypixel', 'skyblock', 'flip', 'bazaar flips', 'bazaar flipper'],
    undefined,
    getCanonicalUrl('/bazaar')
)
