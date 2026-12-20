import { useId, useState } from 'react'
import { Form } from 'react-bootstrap'

export function useBillingPostcode(country?: string) {
    const [postcode, setPostcode] = useState('')
    const isGB = country === 'GB'
    const normalized = postcode.toUpperCase().replace(/\s/g, '')
    const valid = /^(?:[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}|GIR0AA)$/.test(normalized)
    return {
        isGB,
        postcode,
        setPostcode,
        invalid: normalized.length > 0 && !valid,
        northernIreland: isGB && valid && normalized.startsWith('BT')
    }
}

export default function BillingPostcode({ state, subscription }: { state: ReturnType<typeof useBillingPostcode>; subscription?: boolean }) {
    const id = useId()
    const [touched, setTouched] = useState(false)
    const invalid = touched && state.invalid
    if (!state.isGB) return null
    return (
        <Form.Group controlId={id} className="mb-3">
            <Form.Label>Billing postcode (optional)</Form.Label>
            <Form.Control
                autoComplete="billing postal-code"
                aria-describedby={`${id}-hint`}
                placeholder="SW1A 1AA"
                value={state.postcode}
                aria-invalid={invalid}
                isInvalid={invalid}
                onBlur={() => setTouched(true)}
                onChange={event => state.setPostcode(event.target.value)}
            />
            <Form.Text id={`${id}-hint`} role="status">
                {state.northernIreland
                    ? subscription
                        ? 'Direct payments are unavailable in Northern Ireland. Choose one of the payment options shown here.'
                        : 'Direct payments are unavailable in Northern Ireland. Continue with Lemon Squeezy.'
                    : invalid
                        ? 'Enter a valid UK billing postcode, for example SW1A 1AA.'
                        : 'A UK billing postcode can help show the payment options for your address.'}
            </Form.Text>
        </Form.Group>
    )
}
