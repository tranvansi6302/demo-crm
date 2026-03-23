import { Clock, CheckCircle, type LucideIcon, Trash2 } from 'lucide-react'
import { cn } from '~/utils/cns'

// Trạng thái báo giá
export const QUOTATION_STATUS = {
    SAMPLE_CONFIRMED: 0, // Đã xác nhận mẫu
    SAMPLE_APPROVED: 1, // Đã duyệt mẫu
    SAMPLE_CANCELLED: 2 // Đã duyệt mẫu
} as const

export type QuotationStatusKey = keyof typeof QUOTATION_STATUS
export type QuotationStatusValue = (typeof QUOTATION_STATUS)[QuotationStatusKey]

export const QUOTATION_STATUS_CONFIG: Record<
    QuotationStatusKey,
    {
        label: string
        color: string
        bgColor: string
        icon: LucideIcon
        iconColor: string
    }
> = {
    SAMPLE_CONFIRMED: {
        label: 'Chờ duyệt',
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        icon: Clock,
        iconColor: 'text-orange-600'
    },
    SAMPLE_APPROVED: {
        label: 'Đã duyệt',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        icon: CheckCircle,
        iconColor: 'text-green-600'
    },
    SAMPLE_CANCELLED: {
        label: 'Đã hủy',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        icon: Trash2,
        iconColor: 'text-red-600'
    }
}

export const getQuotationStatusConfig = (status?: number | null) => {
    const normalizedStatus = Number(status)

    const statusKey = (Object.keys(QUOTATION_STATUS) as QuotationStatusKey[]).find(
        (key) => QUOTATION_STATUS[key] === normalizedStatus
    )

    return QUOTATION_STATUS_CONFIG[statusKey ?? 'SAMPLE_CONFIRMED']
}

export const ActiveStatusQuotation = ({ status }: { status?: number | null }) => {
    const config = getQuotationStatusConfig(status)

    return (
        <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium w-fit', config.color)}>
            <config.icon className={cn('w-3.5 h-3.5', config.iconColor)} />
            {config.label}
        </div>
    )
}
