import { useEffect, useState } from 'react'
import { Button, Card, Form, Modal } from 'react-bootstrap'
import ItemFilterPropertiesDisplay from '../../ItemFilter/ItemFilterPropertiesDisplay'
import { exportArchivedAuctionsData } from '../../../api/ArchiveApi'
import styles from './ExportArchivedData.module.css'
import HelpIcon from '@mui/icons-material/Help'
import Tooltip from '../../Tooltip/Tooltip'
import { ARCHIVE_ERROR_MESSAGES, hasArchiveRange } from '../../../utils/ArchiveUtils'
import { toast } from 'react-toastify'
import Link from 'next/link'
import { ARCHIVE_EXPORT_ACTIVE_LIMIT, ARCHIVE_EXPORT_RETENTION_DAYS, isArchiveExportWebhookUrl } from '../../../utils/ArchiveExportUtils'

interface Props {
    itemTag: string
    show: boolean
    filter: ItemFilter
    /** Builds the filter when the export starts, as the allowed dates move on while the dialog is open */
    getRequestFilter: () => ItemFilter
    onShowChange: (show: boolean) => void
}

function ExportArchivedData(props: Props) {
    const [showModal, setShowModal] = useState(props.show)
    const [discordWebhookUrl, setDiscordWebhookUrl] = useState<string>('')
    const [outcome, setOutcome] = useState('true')
    const [uniqueItems, setUniqueItems] = useState<boolean>(true)
    const [fullAuctions, setFullAuctions] = useState<boolean>(false)
    const [showConfirmDialog, setShowConfirmDialog] = useState(false)
    const [isExportRunning, setIsExportRunning] = useState(false)

    const displayedFilters = { ...props.filter }
    delete displayedFilters.Sold

    // the webhook is optional: finished exports are also listed on /exports
    const isDiscordWebhookUrlValid = !discordWebhookUrl || isArchiveExportWebhookUrl(discordWebhookUrl)

    useEffect(() => {
        setShowModal(props.show)
        if (props.show) {
            const searchOutcome = props.filter.Sold?.toLowerCase()
            setOutcome(searchOutcome === 'false' || searchOutcome === 'all' ? searchOutcome : 'true')
        }
    }, [props.show, props.filter.Sold])

    function startExport() {
        const flags: string[] = []
        if (uniqueItems && outcome === 'true') {
            flags.push('UniqueItems')
        }

        const filter = props.getRequestFilter()
        delete filter.Sold
        if (outcome !== 'true') {
            filter.Sold = outcome
        }
        if (!hasArchiveRange(filter)) {
            toast.error(ARCHIVE_ERROR_MESSAGES.invalid_params)
            return
        }

        setIsExportRunning(true)
        exportArchivedAuctionsData(props.itemTag, filter, discordWebhookUrl, flags, fullAuctions)
            .then(() => {
                toast.success(
                    <span>
                        Export started. Follow it and download the file on <Link href="/exports">your exports</Link>.
                    </span>
                )
                setShowConfirmDialog(false)
                setShowModal(false)
                props.onShowChange(false)
            })
            .catch(() => {
                // the api helper already shows the error, keep the dialog open to try again
            })
            .finally(() => {
                setIsExportRunning(false)
            })
    }

    return (
        <>
            <Modal
                show={showModal && !showConfirmDialog}
                onHide={() => {
                    setShowModal(false)
                    props.onShowChange(false)
                }}
                size="lg"
            >
                <Modal.Header closeButton>
                    <h4>Export Archived Data</h4>
                </Modal.Header>
                <Modal.Body>
                    <p>Export a CSV of matching ended auctions from the whole archive (back to 2019) that you can import into Excel or other programs.</p>
                    <div style={{ marginBottom: '15px' }}>
                        <p>
                            Clicking start export schedules one export that goes through our archive and extracts the auctions matching the specified filter.
                            You can follow it and download the file on <Link href="/exports">your exports</Link> for {ARCHIVE_EXPORT_RETENTION_DAYS} days after it
                            finished. You can have {ARCHIVE_EXPORT_ACTIVE_LIMIT} exports waiting at once, a full auction export counts as two.
                        </p>
                        <hr />
                        <p style={{ margin: 0 }}>Optionally also send the download link to a Discord Webhook:</p>
                        <Form.Control
                            defaultValue={discordWebhookUrl}
                            onChange={e => setDiscordWebhookUrl(e.target.value.trim())}
                            placeholder="Discord Webhook Url (optional, https://discord.com/api/webhooks/...)"
                        />
                        {!isDiscordWebhookUrlValid ? (
                            <div>
                                <span style={{ color: 'red' }}>The Discord Webhook URL has to look like "https://discord.com/api/webhooks/..."</span>
                            </div>
                        ) : null}
                    </div>
                    <Form.Group className="mb-3" controlId="auctionOutcome">
                        <Form.Label>Auction outcome</Form.Label>
                        <Form.Select value={outcome} onChange={event => setOutcome(event.target.value)}>
                            <option value="true">Sold only</option>
                            <option value="false">Unsold only</option>
                            <option value="all">All ended auctions</option>
                        </Form.Select>
                    </Form.Group>
                    <Form.Group hidden={outcome !== 'true'}>
                        <Form.Label className={styles.label} htmlFor="uniqueItems">
                            Only include last sale
                            <Tooltip
                                type="hover"
                                content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer', marginLeft: 5 }} />}
                                tooltipContent={<span>Only return the last sale of each item (items without a unique id are all included)</span>}
                            />
                        </Form.Label>
                        <Form.Check
                            onChange={event => {
                                setUniqueItems(event.target.checked)
                            }}
                            defaultChecked={uniqueItems}
                            id="uniqueItems"
                            style={{ display: 'inline' }}
                            type="checkbox"
                        />
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className={styles.label} htmlFor="fullAuctions">
                            Full auctions
                            <Tooltip
                                type="hover"
                                content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer', marginLeft: 5 }} />}
                                tooltipContent={
                                    <span>
                                        Every bid, the enchantments, all item attributes and the raw item data instead of the summary columns. The file is many times
                                        larger and counts as two exports.
                                    </span>
                                }
                            />
                        </Form.Label>
                        <Form.Check
                            onChange={event => {
                                setFullAuctions(event.target.checked)
                            }}
                            defaultChecked={fullAuctions}
                            id="fullAuctions"
                            style={{ display: 'inline' }}
                            type="checkbox"
                        />
                    </Form.Group>
                    <hr />
                    <p>Please confirm these are the filters you want to get data for:</p>
                    <Card bg="secondary" style={{ marginBottom: '15px' }}>
                        <Card.Body>
                            <ItemFilterPropertiesDisplay filter={displayedFilters} isEditable={false} />
                        </Card.Body>
                    </Card>
                    <Button
                        disabled={!isDiscordWebhookUrlValid}
                        onClick={() => {
                            setShowConfirmDialog(true)
                        }}
                    >
                        Start Export
                    </Button>
                </Modal.Body>
            </Modal>
            <Modal show={showConfirmDialog} onHide={() => setShowConfirmDialog(false)}>
                <Modal.Header>
                    <Modal.Title>Confirmation</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div>
                        <p>
                            Start the export? You can stop it on your exports page while it waits or runs.
                        </p>
                        <div style={{ display: 'flex', gap: 5, justifyContent: 'space-between' }}>
                            <Button
                                variant="danger"
                                onClick={() => {
                                    setShowConfirmDialog(false)
                                }}
                            >
                                Cancel
                            </Button>
                            <Button disabled={isExportRunning} variant="success" onClick={startExport}>
                                Confirm
                            </Button>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    )
}

export default ExportArchivedData
