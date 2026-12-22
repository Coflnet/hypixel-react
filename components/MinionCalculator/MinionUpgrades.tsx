import { FormEvent, useState } from 'react'
import { Alert, Button, Col, Form, Row, Table } from 'react-bootstrap'
import { usePostApiMinionsEvaluate } from '../../api/_generated/skyApi'
import type { MinionSetupResult } from '../../api/_generated/skyApi.schemas'
import { fuels, hoppers, minions, upgrades } from './setupOptions'

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const items = { ...fuels, ...upgrades, ...hoppers }

function Slot({ label, name, choices }: { label: string; name: string; choices: Record<string, string> }) {
    return (
        <Col sm={6} lg={3}>
            <Form.Label htmlFor={name}>{label}</Form.Label>
            <Form.Select id={name} name={name}>
                <option value="">None</option>
                {Object.entries(choices).map(([tag, display]) => (
                    <option key={tag} value={tag}>
                        {display}
                    </option>
                ))}
            </Form.Select>
        </Col>
    )
}

export function MinionUpgrades({ hours }: { hours: number }) {
    const [generator, setGenerator] = useState('COBBLESTONE_GENERATOR')
    const minion = minions.find(m => m.tag === generator)!
    const evaluation = usePostApiMinionsEvaluate({ fetch: { headers: { 'Content-Type': 'application/json' } } })
    const response = evaluation.data
    const result = response?.status === 200 ? response.data?.setups?.[0] : undefined

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const slot = (name: string) => String(form.get(name) || '')
        evaluation.mutate({
            data: {
                awayHours: Number(form.get('awayHours')),
                setups: [
                    {
                        id: 'current',
                        generatorTag: generator,
                        tier: Number(form.get('tier')),
                        fuel: slot('fuel') || null,
                        upgrades: [slot('upgrade1'), slot('upgrade2')].filter(Boolean),
                        shipping: slot('shipping') || null
                    }
                ]
            }
        })
    }

    return (
        <section aria-label="Minion upgrades">
            <h2 className="h4">What’s in your minion?</h2>
            <p>
                Copy the slots from your minion menu. This comparison uses instant buys and sell offers. It excludes external storage, Derpy and other island
                bonuses.
            </p>
            <Form onSubmit={submit} onChange={() => evaluation.reset()} className="border rounded p-3 mb-3">
                <fieldset disabled={evaluation.isPending}>
                    <Row className="g-3">
                        <Col md={5}>
                            <Form.Label htmlFor="generator">Minion</Form.Label>
                            <Form.Select id="generator" value={generator} onChange={event => setGenerator(event.target.value)}>
                                {minions.map(m => (
                                    <option key={m.tag} value={m.tag}>
                                        {m.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col sm={4} md={2}>
                            <Form.Label htmlFor="tier">Tier</Form.Label>
                            <Form.Select id="tier" name="tier">
                                {Array.from({ length: minion.maxTier }, (_, i) => (
                                    <option key={i} value={i + 1}>
                                        {i + 1}
                                    </option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col sm={8} md={5}>
                            <Form.Label htmlFor="awayHours">Hours between collections (0.25–168)</Form.Label>
                            <Form.Control
                                id="awayHours"
                                name="awayHours"
                                type="number"
                                step="any"
                                min={0.25}
                                max={168}
                                required
                                defaultValue={hours >= 0.25 && hours <= 168 ? hours : ''}
                                placeholder="Enter up to 7 days in hours"
                            />
                        </Col>
                        <Slot label="Fuel" name="fuel" choices={fuels} />
                        <Slot label="Upgrade 1" name="upgrade1" choices={upgrades} />
                        <Slot label="Upgrade 2" name="upgrade2" choices={upgrades} />
                        <Slot label="Hopper" name="shipping" choices={hoppers} />
                        <Col xs={12}>
                            <Button type="submit">{evaluation.isPending ? 'Comparing…' : 'Find upgrades'}</Button>
                        </Col>
                    </Row>
                </fieldset>
            </Form>
            <div aria-live="polite">
                {result ? (
                    <UpgradeResults result={result} />
                ) : evaluation.isError || response ? (
                    <Alert variant="danger">
                        {response?.status === 400 ? 'Check your minion, tier and collection interval.' : 'Could not load upgrade prices. Please try again.'}
                    </Alert>
                ) : null}
            </div>
        </section>
    )
}

function UpgradeResults({ result }: { result: MinionSetupResult }) {
    if (!result.known || result.unreliableFigure || result.coinsPerHour == null) {
        return <Alert variant="warning">No reliable estimate for this setup. Check that the upgrades work together on this minion, or try another tier.</Alert>
    }
    const options = result.options ?? []
    return (
        <>
            <h3 className="h5">
                {result.name} · Tier {result.tier}
            </h3>
            {result.unknownItems?.length ? (
                <Alert variant="warning">
                    Approximate or unsupported items affect this estimate. Check {result.unknownItems.map(tag => items[tag] ?? tag).join(', ')}.
                </Alert>
            ) : null}
            {result.unpricedFuel && <Alert variant="warning">The current fuel price is missing. Earnings exclude that cost.</Alert>}
            <p>
                <strong>{number.format(result.coinsPerHour)} coins/hour</strong>
                {result.hoursToFill != null && <> · Storage fills in {number.format(result.hoursToFill)} hours</>}
                {result.storageLimited && <strong> · Fills before collection</strong>}
            </p>
            {options.length ? (
                <>
                    <p>Each row changes one thing in your current setup. Gains include recurring fuel costs where priced. Compare the rows separately.</p>
                    <Table responsive striped className="align-middle">
                        <thead>
                            <tr>
                                <th>Change</th>
                                <th>Extra coins/hour</th>
                                <th>Cost in coins</th>
                                <th>Payback</th>
                            </tr>
                        </thead>
                        <tbody>
                            {options.map(option => (
                                <tr key={option.tag}>
                                    <th scope="row">
                                        {option.kind === 'tier' ? 'Upgrade to ' : ''}
                                        {option.name}
                                        {option.replaces && <small className="d-block fw-normal">Replaces {items[option.replaces] ?? option.replaces}</small>}
                                    </th>
                                    <td>+{number.format(option.deltaCoinsPerHour)}</td>
                                    <td>
                                        {number.format(option.itemCost)}
                                        {option.recurring && ' per refill'}
                                    </td>
                                    <td>
                                        {option.recurring ? 'Recurring' : option.paybackHours == null ? 'Unknown' : number.format(option.paybackHours) + ' h'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </>
            ) : (
                <Alert variant="info">No priced upgrade increased hourly earnings for this setup.</Alert>
            )}
            {result.replacements?.length ? (
                <details>
                    <summary>Compare other minions at this tier</summary>
                    <ul className="mt-2">
                        {result.replacements.map(other => (
                            <li key={other.name}>
                                <strong>{other.name}</strong> · +{number.format(other.deltaCoinsPerHour)} coins/hour · {other.costIsFloor && 'at least '}
                                {number.format(other.cost)} coins · {other.costIsFloor && 'at least '}
                                {number.format(other.paybackHours)} h to pay back
                            </li>
                        ))}
                    </ul>
                </details>
            ) : null}
        </>
    )
}
