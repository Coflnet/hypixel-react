import { Container } from 'react-bootstrap'
import LowSupply from '../../components/LowSupply/LowSupply'
import Search from '../../components/Search/Search'
import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import { ToolLandingSeo } from '../../components/Seo/ToolLandingSeo'
import { toolLandingSeoContent } from '../../components/Seo/toolLandingSeoContent'

const seoContent = toolLandingSeoContent.lowSupply

export default function Page() {
    return (
        <>
            <Container>
                <Search />
                <h1>Low Supply Items</h1>
                <hr />
                <LowSupply />
                <ToolLandingSeo content={seoContent} />
            </Container>
        </>
    )
}

export const metadata = getHeadMetadata(
    seoContent.metadataTitle,
    seoContent.metadataDescription,
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/lowSupply')
)
