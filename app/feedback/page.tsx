import React from 'react'
import { getHeadMetadata, getCanonicalUrl } from '../../utils/SSRUtils'
import Search from '../../components/Search/Search'
import { Container, Button } from 'react-bootstrap'

export default function Page() {
    return (
        <>
            <Container>
                <Search />
                <h2 className="pageTitle">
                    Feedback
                </h2>
                <hr />
                <div>
                    <p>
                        Hey, we are only a small group of developers. We develop this app in our spare time and try to create a useful application for all the
                        Skyblock players.
                    </p>
                    <p>
                        Therefore, your feedback would be appreciated. If you find something that bothers you or if you have an idea for an improvement please
                        tell us.{' '}
                    </p>
                    <p>We will try to use your feedback to improve the experience for all the Skyblock players who use this application.</p>
                    <p>Thank you very much.</p>
                    <a href="mailto:support@coflnet.com">
                        <Button>Send feedback</Button>
                    </a>
                    <hr />
                    <h4>Contact: </h4>
                    <p>
                        <a href="mailto:support@coflnet.com">
                            <Button>support@coflnet.com</Button>
                        </a>
                    </p>
                    <p>
                        <a target="_blank" rel="noreferrer" href="https://discord.gg/wvKXfTgCfb">
                            <Button>Discord</Button>
                        </a>
                    </p>
                </div>
            </Container>
        </>
    )
}

export const metadata = getHeadMetadata(
    'Feedback',
    'Share your ideas and suggestions for improving our Hypixel SkyBlock tools. Contact our support team via email or Discord to help us build better features for the community.',
    undefined,
    undefined,
    undefined,
    getCanonicalUrl('/feedback')
)
