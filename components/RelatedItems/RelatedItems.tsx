'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Card } from 'react-bootstrap'
import api from '../../api/ApiHelper'
import { orFallback } from '../../utils/PromiseUtils'
import { getSetting, HIDE_RELATED_ITEMS, setSetting } from '../../utils/SettingsUtils'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import styles from './RelatedItems.module.css'
import Image from 'next/image'

interface Props {
    tag: string
    isBazaarItem?: boolean
}

function RelatedItems(props: Props) {
    // null: the related items could not be loaded, the section is left out
    const [relatedItems, setRelatedItems] = useState<Item[] | null>([])
    const [hide, setHide] = useState<boolean>(getSetting(HIDE_RELATED_ITEMS, 'false') === 'true')

    useEffect(() => {
        orFallback(api.getRelatedItems(props.tag), null).then(setRelatedItems)
    }, [props.tag])

    function toggleHide() {
        const newHide = !hide
        setHide(newHide)
        setSetting(HIDE_RELATED_ITEMS, newHide.toString())
    }

    if (!relatedItems) {
        return null
    }

    // Show bazaar flip notice if it's a bazaar item and there are no related items
    if (props.isBazaarItem && relatedItems.length === 0) {
        return (
            <div style={{ paddingBottom: '25px' }}>
                <h3>Related items</h3>
                <p style={{ color: '#6c757d', fontStyle: 'italic' }}>
                    No related items found. Looking for flip opportunities?{' '}
                    <Link href="/bazaar" style={{ textDecoration: 'none' }}>
                        Check out Bazaar Flips →
                    </Link>
                </p>
            </div>
        )
    }

    // If no related items for non-bazaar items, don't show anything
    if (relatedItems.length === 0) {
        return null
    }

    return (
        <>
            {!hide ? (
                <div style={{ paddingBottom: '25px' }}>
                    <h3>
                        Related items
                        <span className={styles.hideIcon} title="Hide related items" onClick={toggleHide}>
                            <VisibilityOff />
                        </span>
                    </h3>
                    <div className={styles.cardsWrapper}>
                        {relatedItems.map(item => (
                            <div className={`${styles.cardWrapper} disableLinkStyle`} style={{ padding: '15px 15px 15px 15px' }} key={item.tag}>
                                <Link href={`/item/${item.tag}`} className="disableLinkStyle">
                                    <Card>
                                        <Card.Header style={{ height: '100%', padding: '20px' }}>
                                            <Card.Title className={styles.ellipsis}>
                                                <div className="ellipse">
                                                    <Image
                                                        crossOrigin="anonymous"
                                                        src={item.iconUrl || ''}
                                                        height="32"
                                                        width="32"
                                                        alt=""
                                                        style={{ marginRight: '5px', float: 'left' }}
                                                        loading="lazy"
                                                    />
                                                    <span title={item.name}>{item.name}</span>
                                                </div>
                                            </Card.Title>
                                        </Card.Header>
                                    </Card>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <p style={{ cursor: 'pointer' }} onClick={toggleHide}>
                    Show related items{' '}
                    <span className={styles.hideIcon} title="Show related items" onClick={toggleHide}>
                        <Visibility />
                    </span>
                </p>
            )}
        </>
    )
}

export default RelatedItems
