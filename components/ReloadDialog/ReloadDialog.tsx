import { useState, ChangeEvent } from 'react'
import { Form, Button } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Link from 'next/link'
import api from '../../api/ApiHelper'
import { hideReloadDialogPermanently } from '../../utils/ReloadFeedbackUtils'
import Tooltip from '../Tooltip/Tooltip'
import styles from './ReloadDialog.module.css'

interface Props {
    onClose()
}

function ReloadDialog(props: Props) {
    const [feedback, setFeedback] = useState<ReloadFeedback>({
        loadNewInformation: false,
        otherIssue: false,
        somethingBroke: false,
        additionalInformation: ''
    })
    const [hasUserInput, setHasUserInput] = useState(false)
    const [showMissingAdditionalInformation, setShowMissingAdditionalInformation] = useState(false)

    function onClose() {
        props.onClose()
    }

    function onSubmit() {
        if (!feedback.additionalInformation) {
            setShowMissingAdditionalInformation(true)
            return
        }
        const feedbackToSend = { ...feedback, href: location.href }

        api.sendFeedback('reload', feedbackToSend)
            .then(() => {
                toast.success('Thank you for your feedback!')
                props.onClose()
            })
            .catch(() => {
                toast.error('Feedback could not be sent.')
                props.onClose()
            })
    }

    function onDontShowAgain() {
        hideReloadDialogPermanently(localStorage)
        props.onClose()
    }

    function onLoadNewInformationChange(e: ChangeEvent<HTMLInputElement>) {
        const newFeedback = { ...feedback }
        newFeedback.loadNewInformation = e.target.checked
        setFeedback(newFeedback)
        setHasUserInput(true)
    }

    function onSomethingBrokeChange(e: ChangeEvent<HTMLInputElement>) {
        const newFeedback = { ...feedback }
        newFeedback.somethingBroke = e.target.checked
        setFeedback(newFeedback)
        setHasUserInput(true)
    }

    function onOtherIssueChange(e: ChangeEvent<HTMLInputElement>) {
        const newFeedback = { ...feedback }
        newFeedback.otherIssue = e.target.checked
        setFeedback(newFeedback)
        setHasUserInput(true)
    }

    function onAdditionalInformationChange(e: ChangeEvent<HTMLInputElement>) {
        const newFeedback = { ...feedback }
        newFeedback.additionalInformation = e.target.value
        if (newFeedback.additionalInformation) {
            setShowMissingAdditionalInformation(false)
        }
        setFeedback(newFeedback)
        setHasUserInput(true)
    }

    return (
        <div>
            <p>
                We noticed that you reloaded the page multiple times. We try to constantly improve our service. To do so we need to know if and what went wrong.
            </p>
            <p>Please tell us, why you reloaded the page:</p>
            <Form>
                <hr />
                <Form.Group>
                    <Form.Label htmlFor="loaddNewInformation">I tried to load new information</Form.Label>
                    <Form.Check
                        id="loaddNewInformation"
                        className={styles.checkbox}
                        defaultChecked={feedback.loadNewInformation}
                        onChange={onLoadNewInformationChange}
                    />
                    <p style={{ fontStyle: 'italic' }}>
                        If you need the most recent information on something you could try to create a notification for it. Currently you can create
                        notifications for Items, Auctions and Players. Do you need something else? Please dont hesitate to ask us.
                    </p>
                </Form.Group>
                <hr />
                <Form.Group>
                    <Form.Label htmlFor="somethingBroke">Something broke</Form.Label>
                    <Form.Check id="somethingBroke" className={styles.checkbox} defaultChecked={feedback.somethingBroke} onChange={onSomethingBrokeChange} />
                    <p style={{ fontStyle: 'italic' }}>You found an bug? Please tell us about it so that we can fix it as soon as possible.</p>
                </Form.Group>

                <hr />
                <Form.Group>
                    <Form.Label htmlFor="otherIssues">Other issue</Form.Label>
                    <Form.Check id="otherIssues" className={styles.checkbox} defaultChecked={feedback.otherIssue} onChange={onOtherIssueChange} />
                    <p style={{ fontStyle: 'italic' }}>If you need any kind of help please join our discord or write us an E-Mail. We are happy to help.</p>
                </Form.Group>

                <hr />
                <Form.Group>
                    <Form.Label htmlFor="additionalInformations">*Additional information</Form.Label>
                    <Form.Control
                        isInvalid={showMissingAdditionalInformation}
                        style={{ height: '75px', resize: 'none' }}
                        id="additionalInformations"
                        as="textarea"
                        onChange={onAdditionalInformationChange}
                    />
                    {showMissingAdditionalInformation ? (
                        <div>
                            <span style={{ color: 'red' }}>Please enter some additional information</span>
                        </div>
                    ) : null}
                </Form.Group>
            </Form>
            <p style={{ fontStyle: 'italic' }}>
                You can always send us feedback on the <Link href="/feedback" onClick={onClose}>feedback page</Link>, linked at the bottom of every page.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '10px' }}>
                <Button variant="secondary" onClick={onDontShowAgain} data-testid="reload-dialog-dont-show-again" style={{ marginRight: 'auto' }}>
                    Don&apos;t show this again
                </Button>
                <Button variant="danger" onClick={onClose}>
                    Close
                </Button>
                <Tooltip
                    type={'hover'}
                    content={
                        <div>
                            <Button variant="success" onClick={onSubmit} disabled={!hasUserInput} style={{ marginLeft: '15px' }}>
                                Submit
                            </Button>
                        </div>
                    }
                    tooltipContent={!hasUserInput ? <span>Please enter some information before submitting feedback</span> : undefined}
                />
            </div>
        </div>
    )
}

export default ReloadDialog
