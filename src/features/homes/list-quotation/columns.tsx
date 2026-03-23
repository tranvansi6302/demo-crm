import type { ColumnDef } from '@tanstack/react-table'
import { ArrowRight, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDate } from '~/utils/format'

import { useMemo } from 'react'
import type { QuotationResType } from '~/features/labs/quotations/quotation.type'
// import { usePermission } from '~/hooks/use-permissions'
// import { useAuthStore } from '~/stores/auth.store'

export const QUOTATION_STATUS = {
    PENDING: 0,
    APPROVED: 1,
    CANCELLED: 2
} as const

export const useColumnsQuotation = () => {
    // const { canEdit, canDelete } = usePermission()
    // const { info } = useAuthStore()

    const columns = useMemo((): ColumnDef<QuotationResType>[] => {
        const baseColumns: ColumnDef<QuotationResType>[] = [
            {
                id: 'stt',
                header: 'STT',
                cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
                size: 50
            },
            {
                accessorKey: 'customerName',
                header: 'Tên khách hàng',
                cell: ({ row }) => <div className='font-medium'>{row.original?.customerCatalog?.fullName}</div>
            },
            {
                accessorKey: 'phoneNumber',
                header: 'Điện thoại liên hệ',
                cell: ({ row }) => (
                    <Link to={`tel:${row.getValue('phoneNumber')}`} className='text-blue-600 hover:underline'>
                        {row.original?.customerCatalog?.telContact ? row.original?.customerCatalog?.telContact : '--'}
                    </Link>
                )
            },
            {
                accessorKey: 'address',
                header: 'Địa chỉ',
                cell: ({ row }) => (
                    <div>{row.original?.customerCatalog?.address ? row.original?.customerCatalog?.address : '--'}</div>
                )
            },
            {
                accessorKey: 'createdAt',
                header: 'Ngày tạo',
                cell: ({ row }) => <div>{row?.original?.quotationDate ? formatDate(row?.original?.quotationDate) : '--'}</div>
            },
            {
                accessorKey: 'price',
                header: 'Tổng tiền',
                cell: ({ row }) => {
                    const price = row.original?.quotationTotal
                    const formatted = new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND'
                    }).format(price)
                    return (
                        <div>
                            {formatted}
                            {/* / <span className='text-primary'>10 chỉ tiêu</span> */}
                        </div>
                    )
                }
            },
            {
                accessorKey: 'phaseStatus',
                header: 'Giai đoạn → Trạng thái',
                cell: ({ row }) => {
                    const status = row.original.isActived
                    let phase = ''
                    let phaseColor = ''
                    let dotColor = ''
                    let isCompleted = false

                    let statusText = ''
                    let statusColor = ''

                    // Determine Phase
                    if (status === 0 || status === 1 || status === 2) {
                        phase = 'Báo giá'
                        phaseColor = 'text-blue-700 bg-blue-50'
                        dotColor = 'bg-blue-600'
                    } else if (status === 3 || status === 4) {
                        phase = 'Nhận mẫu'
                        phaseColor = 'text-purple-700 bg-purple-50'
                        dotColor = 'bg-purple-600'
                    } else if (status === 5 || status === 6) {
                        phase = 'Chuyển mẫu'
                        phaseColor = 'text-indigo-700 bg-indigo-50'
                        dotColor = 'bg-indigo-600'
                    } else if (status === 7 || status === 8) {
                        phase = 'Kết quả'
                        phaseColor = 'text-green-700 bg-green-50'
                        isCompleted = true
                    } else {
                        phase = 'Chưa xác định'
                        phaseColor = 'text-gray-700 bg-gray-50'
                        dotColor = 'bg-gray-600'
                    }

                    // Determine Status
                    let displayStatus = status
                    if ([0, 3, 5, 7].includes(status)) {
                        displayStatus = 0
                        statusText = 'Chờ duyệt'
                        statusColor = 'text-orange-600'
                    } else if ([1, 4, 6, 8].includes(status)) {
                        displayStatus = 1
                        statusText = 'Đã duyệt'
                        statusColor = 'text-green-600'
                    } else if (status === 2) {
                        displayStatus = 2
                        statusText = 'Đã hủy'
                        statusColor = 'text-red-600'
                    }

                    return (
                        <div className='flex items-center gap-2'>
                            {/* Phase Badge */}
                            <div
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${phaseColor}`}
                            >
                                {isCompleted ? (
                                    <CheckCircle className='w-3 h-3 text-green-600' />
                                ) : (
                                    <span className={`relative flex h-2 w-2`}>
                                        <span
                                            className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dotColor} opacity-75`}
                                        ></span>
                                        <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor}`}></span>
                                    </span>
                                )}
                                {phase}
                            </div>

                            {/* Arrow */}
                            <ArrowRight className='w-4 h-4 text-gray-400' />

                            {/* Status Text */}
                            <span className={`text-sm font-medium ${statusColor}`}>{statusText}</span>
                        </div>
                    )
                }
            }
        ]

        return baseColumns
    }, [])

    return columns
}
