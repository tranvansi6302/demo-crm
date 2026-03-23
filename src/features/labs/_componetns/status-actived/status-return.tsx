import { Clock, XCircle, type LucideIcon, FileCheck } from 'lucide-react'
import { cn } from '~/utils/cns'

// Trạng thái active cho phiếu trả kết quả (Phiếu tổng)
export const ACTIVE_STATUS_RETURN = {
    PENDING: 0,      // Chờ duyệt
    APPROVED: 1       // Đã duyệt
} as const

export const RETURN_STATUS = {
    PENDING: 0,
    APPROVED: 1
} as const

export type ReturnStatusKey = 'PENDING' | 'APPROVED'

export const RETURN_STATUS_CONFIG: Record<
    number,
    {
        label: string
        color: string
        bgColor: string
        icon: LucideIcon
        iconColor: string
    }
> = {
    0: {
        label: 'Chờ duyệt',
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        icon: Clock,
        iconColor: 'text-orange-600'
    },
    1: {
        label: 'Đã duyệt',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        icon: FileCheck,
        iconColor: 'text-green-600'
    },
    // Các trạng thái cũ hoặc dùng cho trường hợp khác nếu có
    2: {
        label: 'Chờ duyệt',
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        icon: Clock,
        iconColor: 'text-orange-600'
    },
    3: {
        label: 'Đã duyệt',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        icon: FileCheck,
        iconColor: 'text-green-600'
    },
    4: {
        label: 'Từ chối',
        color: 'text-red-700',
        bgColor: 'bg-red-50',
        icon: XCircle,
        iconColor: 'text-red-600'
    }
}

export const getReturnStatusConfig = (status?: number | null) => {
    const normalizedStatus = Number(status)
    return RETURN_STATUS_CONFIG[normalizedStatus] ?? {
        label: 'Mới',
        color: 'text-blue-700',
        bgColor: 'bg-blue-50',
        icon: FileCheck,
        iconColor: 'text-blue-600'
    }
}

export const ActiveStatusReturn = ({ status }: { status?: number | null }) => {
    const config = getReturnStatusConfig(status)

    return (
        <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium w-fit', config.color, config.bgColor)}>
            <config.icon className={cn('w-3.5 h-3.5', config.iconColor)} />
            {config.label}
        </div>
    )
}
