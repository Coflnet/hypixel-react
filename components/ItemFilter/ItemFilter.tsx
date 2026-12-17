'use client'
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable jsx-a11y/anchor-is-valid */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge, Button, Card, Form, Modal, Spinner } from 'react-bootstrap'
import { getItemFilterFromUrl, normalizeItemFilter, setFilterIntoUrlParams } from '../../utils/Parser/URLParser'
import { keepKnownFilterKeys } from '../../utils/Parser/ItemFilterParams'
import FilterElement from '../FilterElement/FilterElement'
import DeleteIcon from '@mui/icons-material/Delete'
import HelpIcon from '@mui/icons-material/Help'
import AddIcon from '@mui/icons-material/AddCircleOutline'
import { camelCaseToSentenceCase, convertTagToName } from '../../utils/Formatter'
import { FilterType, hasFlag } from '../FilterElement/FilterType'
import { Highlighter, Menu, MenuItem, Typeahead, TypeaheadRef } from 'react-bootstrap-typeahead'
import styles from './ItemFilter.module.css'
import { ITEM_FILTER_USE_COUNT, LAST_USED_FILTER, getSettingsObject, setSetting } from '../../utils/SettingsUtils'
import ModAdvert from './ModAdvert'
import { isAnySearchInputInUse } from '../../utils/SearchFocusUtils'
import { usePathname, useRouter } from 'next/navigation'

interface Props {
    onFilterChange?(filter?: ItemFilter): void
    filters?: FilterOptions[]
    forceOpen?: boolean
    ignoreURL?: boolean
    autoSelect?: boolean
    defaultFilter?: ItemFilter
    disableLastUsedFilter?: boolean
    showModAdvert?: boolean
    showFilterInfoElement?: boolean
    onIsValidChange?(newIsValid: boolean)
    emptyLabel?: string
}

const groupedFilter = [
    ['Enchantment', 'EnchantLvl'],
    ['SecondEnchantment', 'SecondEnchantLvl']
]

function ItemFilter(props: Props) {
    const router = useRouter()
    const pathname = usePathname()
    const [itemFilterState, _setItemFilter] = useState<ItemFilter>({})
    let itemFilter = itemFilterState
    const [expanded, setExpanded] = useState(props.forceOpen || false)
    const [selectedFiltersState, setSelectedFilters] = useState<string[]>([])
    let selectedFilters = selectedFiltersState
    const [showInfoDialog, setShowInfoDialog] = useState(false)
    const [invalidFilters, _setInvalidFilters] = useState(new Set<string>())

    const typeaheadRef = useRef<TypeaheadRef>(null)

    useEffect(() => {
        if (props.filters && props.filters.length > 0) {
            initFilter()
        }
    }, [JSON.stringify(props.filters)])

    const sortedFilterOptions = useMemo(() => {
        if (!props.filters) {
            return undefined
        }
        const sorting = getSettingsObject<{ [key: string]: number }>(ITEM_FILTER_USE_COUNT, {})

        const sorted = props.filters.sort((a, b) => {
            const aCount = sorting[a.name] || 0
            const bCount = sorting[b.name] || 0
            return bCount - aCount
        })

        return sorted
    }, [props.filters])

    function initFilter() {
        if (props.ignoreURL && !props.defaultFilter) {
            return
        }
        itemFilter = normalizeItemFilter(
            props.defaultFilter ? JSON.parse(JSON.stringify(props.defaultFilter)) : getPrefillFilter(props.filters, props.ignoreURL, props.disableLastUsedFilter),
            props.filters || []
        )
        if (Object.keys(itemFilter).length > 0) {
            setExpanded(true)
            Object.keys(itemFilter).forEach(name => {
                if (!props.filters?.find(f => f.name === name)) {
                    delete itemFilter[name]
                    return
                }
                enableFilter(name)
                getGroupedFilter(name).forEach(filter => enableFilter(filter))
            })
            setItemFilter(itemFilter)
            onFilterChange(itemFilter)
        }
    }

    function getGroupedFilter(filterName: string): string[] {
        const result: string[] = []

        const index = groupedFilter.findIndex(group => {
            const groupIndex = group.findIndex(element => {
                return filterName === element
            })
            return groupIndex !== -1
        })

        if (index !== -1) {
            const groupToEnable = groupedFilter[index]
            groupToEnable.forEach(filter => {
                if (filter !== filterName) {
                    result.push(filter)
                }
            })
        }

        return result
    }

    const enableFilter = (filterName: string, filterValue?: string) => {
        if (selectedFilters.some(n => n === filterName)) {
            return
        }

        selectedFilters = [...selectedFilters, filterName]
        setSelectedFilters(selectedFilters)

        if (itemFilter[filterName] === undefined && !filterValue) {
            itemFilter[filterName] = getDefaultValue(filterName)
        }
        if (itemFilter[filterName] === undefined && filterValue) {
            itemFilter[filterName] = filterValue
        }

        updateURLQuery(itemFilter)
        setItemFilter(itemFilter)
    }

    const addFilter = ([selectedFilter]: FilterOptions[]) => {
        if (!selectedFilter) {
            return
        }

        const sortingByUsedMost = getSettingsObject<{ [key: string]: number }>(ITEM_FILTER_USE_COUNT, {})
        if (sortingByUsedMost[selectedFilter.name] !== undefined) {
            sortingByUsedMost[selectedFilter.name] = sortingByUsedMost[selectedFilter.name] + 1
        } else {
            sortingByUsedMost[selectedFilter.name] = 1
        }
        setSetting(ITEM_FILTER_USE_COUNT, JSON.stringify(sortingByUsedMost))

        const currentText = typeaheadRef?.current?.state.text
        const match = currentText?.match(/\((\w+)\)$/)
        let prefillValue: string | undefined = undefined
        if (match) {
            prefillValue = selectedFilter.options.find(option => option.toLowerCase() === match![1].toLowerCase())
        }

        typeaheadRef?.current?.clear()
        typeaheadRef?.current?.blur()

        enableFilter(selectedFilter.name, prefillValue)
        getGroupedFilter(selectedFilter.name).forEach(filter => enableFilter(filter))
    }

    const onFilterClose = () => {
        setSelectedFilters([])
        setExpanded(false)
        setItemFilter({})
        onFilterChange({})
    }

    function onFilterRemoveClick(filterName: string) {
        if (invalidFilters.has(filterName)) {
            const newInvalidFilters = new Set(invalidFilters)
            newInvalidFilters.delete(filterName)
            setInvalidFilters(newInvalidFilters)
        }
        removeFilter(filterName)
        getGroupedFilter(filterName).forEach(filter => removeFilter(filter))
    }

    function removeFilter(filterName: string) {
        if (itemFilter) {
            delete itemFilter[filterName]
            setItemFilter(itemFilter)
            updateURLQuery(itemFilter)
            onFilterChange(itemFilter)
        }
        const newSelectedFilters = selectedFilters.filter(f => f !== filterName)
        selectedFilters = newSelectedFilters
        setSelectedFilters(newSelectedFilters)
    }

    const onEnable = () => {
        setExpanded(true)
        if (!itemFilter) {
            itemFilter = {}
            setItemFilter(itemFilter)
        }
        updateURLQuery(itemFilter)
    }

    const setItemFilter = (itemFilter: ItemFilter) => {
        _setItemFilter({ ...itemFilter })
        updateURLQuery(itemFilter)
    }

    const updateURLQuery = (filter?: ItemFilter) => {
        if (props.ignoreURL) {
            return
        }

        setFilterIntoUrlParams(router, pathname, filter || {})
    }

    function onFilterChange(filter: ItemFilter) {
        const filterCopy = { ...filter }

        let valid = true
        Object.keys(filterCopy).forEach(key => {
            if (!checkForValidGroupedFilter(key, filterCopy)) {
                valid = false
                return
            }
        })

        if (!valid) {
            return
        }

        setItemFilter(filterCopy!)
        if (!props.disableLastUsedFilter) {
            localStorage.setItem(LAST_USED_FILTER, JSON.stringify(filterCopy))
        }
        if (props.onFilterChange) {
            Object.keys(filterCopy).forEach(key => {
                if (filterCopy[key] === '' || filterCopy[key] === null) {
                    delete filterCopy[key]
                }
            })
            props.onFilterChange(filterCopy)
        }
    }

    function checkForValidGroupedFilter(filterName: string, filter: ItemFilter): boolean {
        const groupFilters = getGroupedFilter(filterName)

        let invalid = false
        groupFilters.forEach(name => {
            if (filter[name] === undefined || filter[name] === null) {
                invalid = true
            }
        })

        return !invalid
    }

    function onFilterElementChange(filter?: ItemFilter) {
        const newFilter = itemFilter
        const keys = Object.keys(filter as object)
        if (keys.length > 0) {
            const key = keys[0]
            newFilter![key] = filter![key]
        }

        if ((newFilter.EnchantLvl || newFilter.Enchantment) && !(newFilter.EnchantLvl && newFilter.Enchantment)) {
            return
        }

        onFilterChange(newFilter)
    }

    function onIsValidChange(filterName: string, newIsValid: boolean) {
        const newInvalidFilters = new Set(invalidFilters)
        if (newIsValid) {
            newInvalidFilters.delete(filterName)
        } else {
            newInvalidFilters.add(filterName)
        }
        setInvalidFilters(newInvalidFilters)
    }

    function setInvalidFilters(newInvalidFilters: Set<string>) {
        if (props.onIsValidChange) {
            props.onIsValidChange(newInvalidFilters.size === 0)
        }
        _setInvalidFilters(newInvalidFilters)
    }

    function getDefaultValue(filterName: string): string {
        const options = props.filters?.find(f => f.name === filterName)
        let defaultValue = ''
        if (options && options.options[0] !== null && options.options[0] !== undefined) {
            // dont set the first option for search-selects
            if ((hasFlag(options.type, FilterType.EQUAL) && hasFlag(options.type, FilterType.SIMPLE)) || hasFlag(options.type, FilterType.BOOLEAN)) {
                defaultValue = options.options[0]
                if (options.name === 'Everything') {
                    defaultValue = 'true'
                }
            }
        }
        if (filterName === 'Color') {
            defaultValue = '#000000'
        }
        return defaultValue
    }

    const filterList = selectedFilters.map(filterName => {
        const options = props.filters?.find(f => f.name === filterName)
        if (!options) {
            return null
        }

        let defaultValue = getDefaultValue(filterName)
        if (itemFilter[filterName]) {
            defaultValue = itemFilter[filterName]
        }
        return (
            <div key={filterName} className={styles.filterElement}>
                <FilterElement
                    onFilterChange={onFilterElementChange}
                    options={options}
                    defaultValue={defaultValue}
                    onIsValidChange={newValue => onIsValidChange(filterName, newValue)}
                />
                <div className={styles.removeFilter} onClick={() => onFilterRemoveClick(filterName)}>
                    <DeleteIcon color="error" />
                </div>
            </div>
        )
    })

    const infoIconElement = (
        <div>
            <span
                style={{ cursor: 'pointer', position: 'absolute', top: '10px', right: '10px', color: '#007bff' }}
                onClick={() => {
                    setShowInfoDialog(true)
                }}
            >
                <HelpIcon />
            </span>
            {showInfoDialog ? (
                <Modal
                    show={showInfoDialog}
                    onHide={() => {
                        setShowInfoDialog(false)
                    }}
                >
                    <Modal.Header closeButton>
                        <h4>Item Filter Information</h4>
                    </Modal.Header>
                    <Modal.Body>
                        <p>
                            You can add various filters depending on the item type. The graph and recent/active auctions will be updated to only include items
                            with the selected properties.
                        </p>
                        <hr />
                        <h4>
                            <Badge bg="danger">Caution</Badge>
                        </h4>
                        <p>
                            Some filter requests take quite some time to process. That's because we have to search through millions of auctions that potentially
                            match your filter. This can lead to no auctions being displayed at all because your browser thinks that our server is unavailable.
                            If that happens please let us know. We may implement scheduled filters where you will get an email or push notification when we
                            computed a result for your filter.
                        </p>
                        <p>
                            If you are missing a filter please ask for it on our{' '}
                            <a target="_blank" rel="noreferrer" href="https://discord.gg/wvKXfTgCfb">
                                Discord
                            </a>
                            .
                        </p>
                    </Modal.Body>
                </Modal>
            ) : (
                ''
            )}
        </div>
    )

    return (
        <div className={styles.itemFilter}>
            {!expanded ? (
                <div>
                    <a href="#" onClick={() => onEnable()}>
                        <AddIcon />
                        <span> Add Filter</span>
                    </a>
                </div>
            ) : (
                <Card>
                    <Card.Title style={{ margin: '10px' }}>
                        Filter
                        {props.showFilterInfoElement ? infoIconElement : null}
                    </Card.Title>
                    <Card.Body>
                        {props.showModAdvert ? <ModAdvert /> : null}
                        <Form style={{ marginBottom: '5px' }}>
                            <Form.Group>
                                {props?.filters && props.filters?.length > 0 ? (
                                    <div className={styles.addFilterSelect}>
                                        <Typeahead
                                            id="add-filter-typeahead"
                                            autoFocus={
                                                props.autoSelect === undefined
                                                    ? Object.keys(getPrefillFilter(props.filters, props.ignoreURL, props.disableLastUsedFilter)).length === 0 &&
                                                    !isAnySearchInputInUse()
                                                    : props.autoSelect
                                            }
                                            defaultOpen={
                                                props.autoSelect === undefined
                                                    ? Object.keys(getPrefillFilter(props.filters, props.ignoreURL, props.disableLastUsedFilter)).length === 0 &&
                                                    !isAnySearchInputInUse()
                                                    : props.autoSelect
                                            }
                                            renderMenu={(results, { ...menuProps }, state) => {
                                                return <Menu {...menuProps}>
                                                    {results.map((option, index) => <MenuItem key={index} option={option} position={index}>
                                                        <Highlighter search={state.text}>{(option as FilterOptions).name}</Highlighter>
                                                        {['Skin', 'PetSkin', 'DyeItem'].includes((option as FilterOptions).name) ? ' (applied)' : ''}
                                                    </MenuItem>
                                                    )}
                                                    <Menu.Header>You can search for filters both by their name and possible values (if available)</Menu.Header>
                                                </Menu>
                                            }}
                                            ref={typeaheadRef}
                                            placeholder="Add filter"
                                            onChange={addFilter}
                                            options={sortedFilterOptions || []}
                                            labelKey={(options: FilterOptions) => {
                                                const text = typeaheadRef.current?.state.text
                                                let optionsString = ''
                                                const name = options.name
                                                const searchString = name?.replace(/\s/g, '').toLowerCase()
                                                const description = options.description ? options.description.replace(/\s/g, '').toLowerCase() : ''

                                                // If the restult was found because of the options, show the options at the end of the string
                                                if (text && !searchString?.includes(text) && !description.includes(text)) {
                                                    const searchString = text.replace(/\s/g, '').toLowerCase()
                                                    const matchingOptions = options.options.filter(option => option.toLowerCase().includes(searchString))

                                                    if (matchingOptions.length > 0) {
                                                        optionsString = matchingOptions
                                                            .map(option => {
                                                                if (option.toLowerCase() === option) {
                                                                    return convertTagToName(option).trim()
                                                                }
                                                                if (option.toUpperCase() === option) {
                                                                    return convertTagToName(option).trim()
                                                                }
                                                                return camelCaseToSentenceCase(option).trim()
                                                            })
                                                            .join(', ')
                                                    }
                                                }

                                                if (name[0].toLowerCase() === name[0]) {
                                                    return `${convertTagToName(name)} ${optionsString ? `(${optionsString})` : ''}`
                                                }

                                                return `${camelCaseToSentenceCase(name)} ${optionsString ? `(${optionsString})` : ''}`
                                            }}
                                            filterBy={(options: FilterOptions, props) => {
                                                const searchString = props.text.replace(/\s/g, '').toLowerCase()
                                                const name = (props.labelKey as (option: FilterOptions) => string)(options).toLowerCase()
                                                const initials = name.match(/\b\w/g)?.join('') ?? ''
                                                const description = options.description ? options.description.replace(/\s/g, '').toLowerCase() : ''

                                                const matchingOptions = options.options.filter(option => option.toLowerCase().includes(searchString))

                                                return (
                                                    name.replace(/\s/g, '').includes(searchString) ||
                                                    initials.includes(searchString) ||
                                                    description.includes(searchString) ||
                                                    matchingOptions.length > 0
                                                )
                                            }}
                                            emptyLabel={props.emptyLabel || 'No matches found. Filters which would not show any results are hidden'}
                                        ></Typeahead>
                                    </div>
                                ) : (
                                    <Spinner animation="border" role="status" variant="primary" />
                                )}
                            </Form.Group>
                            <div className={styles.filterContainer}>{filterList}</div>
                        </Form>
                        {props.forceOpen ? null : (
                            <div style={{ display: 'flex', justifyContent: 'end', marginTop: '10px' }}>
                                <Button variant="danger" onClick={() => onFilterClose()}>
                                    {selectedFilters.length ? 'Clear filters' : 'Close'}
                                </Button>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}
        </div>
    )
}
export default ItemFilter

export function getPrefillFilter(filterOptions: FilterOptions[] = [], ignoreURL: boolean = false, disableLastUsedFilter: boolean = false) {
    let itemFilter = !ignoreURL ? keepKnownFilterKeys(getItemFilterFromUrl(), filterOptions) : {}
    if (Object.keys(itemFilter).length === 0 && !disableLastUsedFilter) {
        itemFilter = getFilterFromLocalStorage(filterOptions) || {}
    }
    return normalizeItemFilter(itemFilter, filterOptions)
}

/**
 * Gets the last used filter from the local storage and removes all properties not available in the allowed filters
 * @returns the filter or null if no last used filter is found
 */
function getFilterFromLocalStorage(filterOptions: FilterOptions[] = []): ItemFilter | null {
    const localStorageLastFilter = localStorage.getItem(LAST_USED_FILTER)
    if (localStorageLastFilter === null) {
        return null
    }
    const filter: ItemFilter = JSON.parse(localStorageLastFilter)
    // A unique id identifies a single item. Only apply it when explicitly selected or linked.
    delete filter.UId
    Object.keys(filter).forEach(key => {
        if (filterOptions.findIndex(f => f.name === key) === -1) {
            delete filter[key]
        }
    })
    return filter
}
