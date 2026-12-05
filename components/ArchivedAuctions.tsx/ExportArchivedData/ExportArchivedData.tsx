import { useEffect, useState } from 'react'
import { Button, Card, Form, Modal } from 'react-bootstrap'
import ItemFilterPropertiesDisplay from '../../ItemFilter/ItemFilterPropertiesDisplay'
import { exportArchivedAuctionsData } from '../../../api/ArchiveApi'
import styles from './ExportArchivedData.module.css'
import HelpIcon from '@mui/icons-material/Help'
import Tooltip from '../../Tooltip/Tooltip'
import { isValidDiscordWebhookUrl } from '../../../utils/NotificationChannelUtils'
import { ARCHIVE_ERROR_MESSAGES, hasArchiveRange } from '../../../utils/ArchiveUtils'
import { toast } from 'react-toastify'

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
    const [includeSocialInformation, setIncludeSocialInformation] = useState<boolean>(false)
    const [includeInventoryCheck, setIncludeInventoryCheck] = useState<boolean>(false)
    const [uniqueItems, setUniqueItems] = useState<boolean>(true)
    const [showConfirmDialog, setShowConfirmDialog] = useState(false)
    const [isExportRunning, setIsExportRunning] = useState(false)

    const isDiscordWebhookUrlValid = !!discordWebhookUrl && isValidDiscordWebhookUrl(discordWebhookUrl)

    useEffect(() => {
        setShowModal(props.show)
    }, [props.show])

    function startExport() {
        const flags: string[] = []
        if (includeSocialInformation) {
            flags.push('IncludeSocial')
        }
        if (includeInventoryCheck) {
            flags.push('InventoryCheck')
        }
        if (uniqueItems) {
            flags.push('UniqueItems')
        }

        const filter = props.getRequestFilter()
        if (!hasArchiveRange(filter)) {
            toast.error(ARCHIVE_ERROR_MESSAGES.invalid_params)
            return
        }

        setIsExportRunning(true)
        exportArchivedAuctionsData(props.itemTag, filter, discordWebhookUrl, flags)
            .then(() => {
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
                    <p>Export a CSV of matching archived sold auctions that you can import into Excel or other programs.</p>
                    <div style={{ marginBottom: '15px' }}>
                        <p>
                            Clicking start export schedules one export to go through our archive and extract the items matching the specified filter. You can
                            schedule 4 exports at once.
                        </p>
                        <hr />
                        <p style={{ margin: 0 }}>The file will be sent to the following Discord Webhook:</p>
                        <Form.Control
                            defaultValue={discordWebhookUrl}
                            onChange={e => setDiscordWebhookUrl(e.target.value)}
                            placeholder="Discord Webhook Url (https://discord.com/api/... or https://discordapp.com/api/...)"
                        />
                        {discordWebhookUrl && !isValidDiscordWebhookUrl(discordWebhookUrl) ? (
                            <div>
                                <span style={{ color: 'red' }}>The Discord Webhook URL has to start with "https://discord.com/api/..." or "https://discordapp.com/api/webhooks/..."</span>
                            </div>
                        ) : null}
                    </div>
                    <Form.Group>
                        <Form.Label className={styles.label} htmlFor="includeSocialInformation">
                            Include social information
                            <Tooltip
                                type="hover"
                                content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer', marginLeft: 5 }} />}
                                tooltipContent={<span>Add social information of the auction buyer like discord</span>}
                            />
                        </Form.Label>
                        <Form.Check
                            onChange={event => {
                                setIncludeSocialInformation(event.target.checked)
                            }}
                            defaultChecked={includeSocialInformation}
                            id="includeSocialInformation"
                            style={{ display: 'inline' }}
                            type="checkbox"
                        />
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className={styles.label} htmlFor="includeInventoryCheck">
                            Include inventory check
                            <Tooltip
                                type="hover"
                                content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer', marginLeft: 5 }} />}
                                tooltipContent={
                                    <span>
                                        Add a check to see if the item is in the players inventory and in which inventory (talisman, armor, backpack, ...)
                                    </span>
                                }
                            />
                        </Form.Label>
                        <Form.Check
                            onChange={event => {
                                setIncludeInventoryCheck(event.target.checked)
                            }}
                            defaultChecked={includeInventoryCheck}
                            id="includeInventoryCheck"
                            style={{ display: 'inline' }}
                            type="checkbox"
                        />
                    </Form.Group>
                    <Form.Group>
                        <Form.Label className={styles.label} htmlFor="uniqueItems">
                            Only include last sale
                            <Tooltip
                                type="hover"
                                content={<HelpIcon style={{ color: '#007bff', cursor: 'pointer', marginLeft: 5 }} />}
                                tooltipContent={<span>Only return the last sale of each item</span>}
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
                    <hr />
                    <p>Please confirm these are the filters you want to get data for:</p>
                    <Card bg="secondary" style={{ marginBottom: '15px' }}>
                        <Card.Body>
                            <ItemFilterPropertiesDisplay filter={props.filter} isEditable={false} />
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
                            Are you sure you want to start the export? It can't be canceled once started.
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
