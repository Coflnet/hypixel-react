'use client'

import { useState } from 'react'
import { Button, Row, Col, Form } from 'react-bootstrap'
import type { CoflnetSkyMayorModelsModelElectionPeriod } from '../../../api/_generated/skyApi.schemas'
import { earliestFullWeek, mayorPresets, type YearDateRange } from './YearDateRangeUtils'

interface Props {
    mayorPeriods: CoflnetSkyMayorModelsModelElectionPeriod[]
    value: YearDateRange | null
    chartOnly: boolean
    onChange: (range: YearDateRange | null) => void
}

export default function QuickDateSelect({ mayorPeriods, value, chartOnly, onChange }: Props) {
    const [draft, setDraft] = useState<YearDateRange>(value ?? {})
    const [showPicker, setShowPicker] = useState(false)
    const { lastMayor, election } = mayorPresets(mayorPeriods)
    const invalidRange = Boolean(draft.startDate && draft.endDate && draft.startDate > draft.endDate)
    const today = new Date().toISOString().slice(0, 10)

    function apply(range: YearDateRange | null) {
        setDraft(range ?? {})
        onChange(range)
    }

    return (
        <section aria-labelledby="year-date-heading" style={{ marginTop: '20px', padding: '15px', backgroundColor: 'var(--bs-secondary)', borderRadius: '5px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 id="year-date-heading" className="m-0">{chartOnly ? 'Chart Date Range' : 'Custom Date Range'}</h6>
                <Button variant="outline-light" size="sm" aria-expanded={showPicker} aria-controls="year-date-picker" onClick={() => setShowPicker(!showPicker)}>
                    {showPicker ? 'Hide' : 'Show'} Date Picker
                </Button>
            </div>

            <div className="d-flex flex-wrap gap-2 mb-3">
                {lastMayor?.name && (
                    <Button variant="outline-warning" size="sm" onClick={() => apply(lastMayor.range)}>
                        Last Mayor ({lastMayor.name})
                    </Button>
                )}
                {election && (
                    <Button variant="outline-info" size="sm" onClick={() => apply(election.range)}>
                        {election.name} Election (±5 days)
                    </Button>
                )}
                <Button variant="outline-success" size="sm" onClick={() => apply(earliestFullWeek())}>
                    Earliest Full Week
                </Button>
            </div>

            {showPicker && (
                <Row as="form" id="year-date-picker" className="align-items-end g-2" onSubmit={event => {
                    event.preventDefault()
                    apply(draft)
                }}>
                    <Col xs={12} md={5}>
                        <Form.Label htmlFor="year-start-date" className="d-block mb-1">Start Date (UTC)</Form.Label>
                        <Form.Control id="year-start-date" size="sm" type="date" max={today} value={draft.startDate ?? ''}
                            onChange={event => setDraft({ ...draft, startDate: event.target.value || undefined })} />
                    </Col>
                    <Col xs={12} md={5}>
                        <Form.Label htmlFor="year-end-date" className="d-block mb-1">End Date (UTC)</Form.Label>
                        <Form.Control id="year-end-date" size="sm" type="date" max={today} value={draft.endDate ?? ''}
                            onChange={event => setDraft({ ...draft, endDate: event.target.value || undefined })} />
                    </Col>
                    <Col xs={12} md={2} className="d-flex gap-2">
                        <Button size="sm" type="submit" disabled={invalidRange || (!draft.startDate && !draft.endDate)}>Apply</Button>
                        <Button size="sm" type="button" variant="outline-secondary" onClick={() => apply(null)}>Reset</Button>
                    </Col>
                    {invalidRange && <Col xs={12}><p className="mb-0" role="alert">End date must be on or after the start date.</p></Col>}
                </Row>
            )}
        </section>
    )
}
