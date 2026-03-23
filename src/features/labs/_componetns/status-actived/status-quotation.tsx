import { PlusCircle, CheckCircle, type LucideIcon, Trash2, Clock } from 'lucide-react'
import { cn } from '~/utils/cns'

export const ACTIVE_STATUS = {
    NEW: 0,
    PENDING: 1,
    DELETE: 2,
    APPROVED: 3
} as const

export type ActiveStatusKey = keyof typeof ACTIVE_STATUS
export type ActiveStatusValue = (typeof ACTIVE_STATUS)[ActiveStatusKey]

export const ACTIVE_STATUS_CONFIG: Record<
    ActiveStatusKey,
    {
        label: string
        color: string
        icon: LucideIcon
        iconColor: string
    }
> = {
    NEW: {
        label: 'Mới tạo báo giá',
        color: 'text-blue-700',
        icon: PlusCircle,
        iconColor: 'text-blue-600'
    },
    PENDING: {
        label: 'Chờ duyệt báo giá',
        color: 'text-orange-700',
        icon: Clock,
        iconColor: 'text-orange-600'
    },
    APPROVED: {
        label: 'Đã duyệt báo giá',
        color: 'text-green-700',
        icon: CheckCircle,
        iconColor: 'text-green-600'
    },
    DELETE: {
        label: 'Đã xóa báo giá',
        color: 'text-red-700',
        icon: Trash2,
        iconColor: 'text-red-600'
    }
}

export const getActiveStatusConfig = (status?: number | null) => {
    const normalizedStatus = Number(status)

    const statusKey = (Object.keys(ACTIVE_STATUS) as ActiveStatusKey[]).find((key) => ACTIVE_STATUS[key] === normalizedStatus)

    return ACTIVE_STATUS_CONFIG[statusKey ?? 'NEW']
}

export const ActiveStatusQuotation = ({ status }: { status?: number | null }) => {
    const config = getActiveStatusConfig(status)

    return (
        <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium w-fit', config.color)}>
            <config.icon className={cn('w-3.5 h-3.5', config.iconColor)} />
            {config.label}
        </div>
    )
}
