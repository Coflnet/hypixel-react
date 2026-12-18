import { Container } from 'react-bootstrap'
import McpConsent from '../../../components/McpConsent/McpConsent'
import NavBar from '../../../components/NavBar/NavBar'
import { getHeadMetadata } from '../../../utils/SSRUtils'

export default function Page() {
    return (
        <Container>
            <h2>
                <NavBar />
                Connect an AI app
            </h2>
            <hr />
            <McpConsent />
        </Container>
    )
}

export const metadata = {
    ...getHeadMetadata('Connect an AI app', 'Allow an AI app to read your SkyCofl data.'),
    robots: { index: false, follow: false }
}
