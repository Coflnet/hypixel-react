'use client'
import { useLegalLocale } from '../../hooks/useLegalLocale'
import { getWithdrawContractLabel, getWithdrawalUrl } from '../../utils/LegalLinks'

/** the permanent withdrawal link (§ 356a BGB) to Coflnet's withdrawal page, in the browser's language */
export default function WithdrawContractLink({ className }: { className?: string }) {
    const locale = useLegalLocale()
    return (
        <a href={getWithdrawalUrl(locale)} className={className} target="_blank" rel="noreferrer" lang={locale} data-testid="withdraw-contract-link">
            {getWithdrawContractLabel(locale)}
        </a>
    )
}
