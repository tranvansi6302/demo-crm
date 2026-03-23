import { CheckCircle, Clock, type LucideIcon } from 'lucide-react'
import { cn } from '~/utils/cns'

// export const ACTIVE_STATUS_TRANSFER = {
//     PENDING: 5, //
//     APPROVED: 6 //
// } as const
export const ACTIVE_STATUS_TRANSFER = {
    PENDING: 0, //
    APPROVED: 1 //
} as const

export type ActiveStatusKey = keyof typeof ACTIVE_STATUS_TRANSFER
export type ActiveStatusValue = (typeof ACTIVE_STATUS_TRANSFER)[ActiveStatusKey]

export const ACTIVE_STATUS_TRANSFER_CONFIG: Record<
    ActiveStatusKey,
    {
        label: string
        color: string
        bgColor: string
        icon: LucideIcon
        iconColor: string
    }
> = {
    PENDING: {
        label: 'Chờ duyệt',
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        icon: Clock,
        iconColor: 'text-orange-600'
    },
    APPROVED: {
        label: 'Đã duyệt',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        icon: CheckCircle,
        iconColor: 'text-green-600'
    }
}

const getStatusTransfer = (status?: number | null) => {
    const normalizedStatus = Number(status)

    const statusKey = (Object.keys(ACTIVE_STATUS_TRANSFER) as ActiveStatusKey[]).find(
        (key) => ACTIVE_STATUS_TRANSFER[key] === normalizedStatus
    )

    return ACTIVE_STATUS_TRANSFER_CONFIG[statusKey ?? 'PENDING']
}

export const ActiveStatusTransfer = ({ status }: { status?: number | null }) => {
    const config = getStatusTransfer(status)

    return (
        <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium w-fit', config.color)}>
            <config.icon className={cn('w-3.5 h-3.5', config.iconColor)} />
            {config.label}
        </div>
    )
}
