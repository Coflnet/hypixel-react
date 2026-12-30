import { useState } from 'react'
import { Alert, Modal, Button } from 'react-bootstrap'

interface Props {
    show: boolean
    onClose: () => void
    onCancel: () => void | Promise<void>
    subscription?: PremiumSubscription
}

/** PayPal cancels at once (access still lasts to the period end), so such a subscription cannot be resumed */
function cannotResume(subscription: PremiumSubscription): boolean {
    return subscription.canResume === false || subscription.providerSlug === 'paypal'
}

function getProviderName(subscription: PremiumSubscription): string {
    return subscription.providerSlug === 'paypal' ? 'PayPal' : 'The payment provider'
}

function CancelSubscriptionFeedbackDialog(props: Props) {
    const [canceling, setCanceling] = useState(false)
    const [error, setError] = useState('')

    function onAbort() {
        if (canceling) return
        setError('')
        props.onClose()
    }

    async function cancelSubscription() {
        if (canceling) return
        setCanceling(true)
        setError('')
        try {
            await props.onCancel()
            props.onClose()
        } catch {
            setError('Could not confirm cancellation. Check your subscription status and try again.')
        } finally {
            setCanceling(false)
        }
    }

    return (
        <Modal show={props.show} onHide={onAbort}>
            <Modal.Header closeButton={!canceling}>
                <Modal.Title>Cancel Subscription</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error ? <Alert variant="danger">{error}</Alert> : null}
                {props.subscription ? (
                    <div>
                        <p>
                            <strong>{props.subscription.productName}</strong> · Subscription #{props.subscription.externalId}
                        </p>
                        <p>
                            {props.subscription.slotCount === 1
                                ? 'This stops renewal for this single slot only. Your other subscriptions stay active.'
                                : (props.subscription.slotCount || 0) > 1
                                  ? `This stops renewal for all ${props.subscription.slotCount} slots in this subscription. A bundle cannot be canceled one slot at a time.`
                                  : 'This stops renewal for this subscription.'}{' '}
                            Access continues through the paid period.
                        </p>
                        {cannotResume(props.subscription) ? (
                            <p>
                                {getProviderName(props.subscription)} ends the subscription right away, so it cannot be resumed later. To keep Premium after the
                                paid period, start a new subscription.
                            </p>
                        ) : null}
                    </div>
                ) : null}
                <div className="d-flex justify-content-end gap-2 flex-wrap">
                    <Button variant="secondary" disabled={canceling} onClick={onAbort}>
                        Keep subscription
                    </Button>
                    <Button variant="danger" disabled={canceling} onClick={cancelSubscription}>
                        {canceling ? 'Canceling…' : 'Confirm cancellation'}
                    </Button>
                </div>
            </Modal.Body>
        </Modal>
    )
}

export default CancelSubscriptionFeedbackDialog
