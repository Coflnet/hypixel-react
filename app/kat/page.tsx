import { Container } from 'react-bootstrap'
import { initAPI } from '../../api/ApiHelper'
import { KatFlips } from '../../components/KatFlips/KatFlips'
import Search from '../../components/Search/Search'
import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import { BottomBanner } from '../../components/BottomBanner/BottomBanner'
import { ToolLandingSeo } from '../../components/Seo/ToolLandingSeo'
import { toolLandingSeoContent } from '../../components/Seo/toolLandingSeoContent'
import { LiveDataSummary } from '../../components/LiveDataSummary/LiveDataSummary'
import { summarizeKatFlips } from '../../utils/LiveDataSummary'
import type { KatFlip as ApiKatFlip } from '../../api/_generated/skyApi.schemas'

const seoContent = toolLandingSeoContent.kat

export default async function Page() {
    const api = initAPI(true)
    const response = await api.getKatFlips()
    const flips = Array.isArray(response) ? response : []
    const loadedAt = new Date()
    return (
        <>
            <Container>
                <Search />
                <h1>Kat Flips</h1>
                <hr />
                <LiveDataSummary
                    title="Top Kat flips right now"
                    listName="Most profitable Hypixel SkyBlock Kat pet upgrade flips right now"
                    entries={summarizeKatFlips(flips as unknown as ApiKatFlip[])}
                    updatedAt={loadedAt}
                    note="Profit is an estimate from current auction and bazaar prices."
                />
                <KatFlips flips={flips} />
                <ToolLandingSeo content={seoContent} />
            </Container>
            <BottomBanner />
        </>
    )
}

export const metadata = getHeadMetadata(
    seoContent.metadataTitle,
    seoContent.metadataDescription,
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/kat')
)

export const revalidate = 0
