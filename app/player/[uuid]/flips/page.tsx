import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FlipTracking } from '../../../../components/FlipTracking/FlipTracking'
import Search from '../../../../components/Search/Search'
import { parseFlipTrackingResponse, parsePlayer } from '../../../../utils/Parser/APIResponseParser'
import { getHeadMetadata, getCanonicalUrl, applyPlayerRobots } from '../../../../utils/SSRUtils'
import { Container } from 'react-bootstrap'
import { getFlipListEmbedDescription, getPlayerEmbedOptions, getPlayerHeadRenderUrl } from '../../../../utils/EmbedUtils'
import { DiscordEmbedLink } from '../../../../components/DiscordEmbed/DiscordEmbedLink'
import { getFlipData } from './flipData'

export default async function Page(props) {
    const params = await props.params
    const flipData = await getFlipData(params.uuid)

    const flipTrackingResponse = parseFlipTrackingResponse(flipData.flipTrackingResponse)
    const player = parsePlayer(flipData.player)

    const enchantments = ["Ultimate Chimera 5", "Sharpness 6", "Protection 7", "Growth 7", "Power 7", "Giant Killer 6", "Thunderlord 6", "Looting 4"]
    const sampleEnchantment = enchantments[(player.name?.length || 0) % enchantments.length]

    return (
        <>
            <DiscordEmbedLink segments={['player', params.uuid, 'flips']} />
            <Container>
                <Search
                    type="player"
                    currentElement={
                        <p>
                            <span style={{ fontSize: 'larger', marginRight: '20px' }}>Tracked flips of:</span>
                            <Link href={`/player/${player.uuid}`} className="disableLinkStyle">
                                <span style={{ cursor: 'pointer' }}>
                                    <Image
                                        crossOrigin="anonymous"
                                        className="playerHeadIcon"
                                        src={player.iconUrl || ''}
                                        height="32"
                                        width="32"
                                        alt=""
                                        style={{ marginRight: '10px' }}
                                    />
                                    <span>{player.name}</span>
                                </span>
                            </Link>
                        </p>
                    }
                />
                <Suspense>
                    <FlipTracking
                        initialData={flipTrackingResponse}
                        playerName={player.name}
                        playerUUID={params.uuid}
                        loadError={flipData.loadError}
                        renderedAt={Date.now()}
                    />
                </Suspense>
                <div style={{ marginBottom: '20px', marginTop: '10px' }}>
                    <p>
                        By default, this page shows tracked flips for <b>{player.name}</b> from the last 7 days.
                        It supports lowball tracking if the user or the player they traded with uses <Link href="/mod">our mod</Link>.
                        It also accounts for any attribute changes done to items like applying enchantments (e.g. {sampleEnchantment}), hot potato books, adding reforges, etc.
                        You can find such flips on the <Link href="/attributeFlips">Attribute Flips</Link> page.
                        Some craft flips of item upgrading are also supported in tracking like necrons handle to hyperion (<Link href="/crafts">Crafts</Link>).
                    </p>
                </div>
            </Container>
        </>
    )
}

export async function generateMetadata(props) {
    const params = await props.params
    const { flipTrackingResponse, player, loadError } = await getFlipData(params.uuid)
    const parsedPlayer = parsePlayer(player)

    const metadata = getHeadMetadata(
        `Tracked flips of ${parsedPlayer.name}`,
        loadError || getFlipListEmbedDescription(parseFlipTrackingResponse(flipTrackingResponse), parsedPlayer.name),
        getPlayerHeadRenderUrl(params.uuid),
        ['tracker'],
        `${parsedPlayer.name} | Tracked Flips`,
        getCanonicalUrl(`/player/${params.uuid}/flips`),
        getPlayerEmbedOptions(parsedPlayer.name)
    )
    return applyPlayerRobots(metadata, params.uuid)
}

export const revalidate = 0
