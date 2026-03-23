import type { ColumnDef } from '@tanstack/react-table'
import { CheckCircle, Clock, Download, FilePenLine, MoreVertical, Trash2Icon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import LangText from '~/components/lang-text'
import { formatDate } from '~/utils/format'
import type { QuotationResType } from '../quotation.type'

import { useMemo } from 'react'

export const QUOTATION_STATUS = {
    PENDING: 0,
    APPROVED: 1,
    CANCELLED: 2
} as const

export const useColumnsQuotation = ({
    onEdit,
    onView,
    onUpdateStatus,
    onDownLoad,
    onDownLoadResult,
    onViewHistory,
    activeTab
}: {
    onEdit: (id: number, idCus: number) => void
    onView: (id: number, idCus: number) => void
    onDownLoad: (id: number) => void
    onDownLoadResult?: (id: number, uploadFileId?: number) => void
    onViewHistory: (id: number) => void
    onUpdateStatus: (data: { isActived: number; id: number }) => void
    activeTab?: number
}) => {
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
                accessorKey: 'quotationCode',
                header: 'Số báo giá',
                cell: ({ row }) => <div className='font-semibold text-blue-600'>{row.original?.quotationCode}</div>
            },
            {
                accessorKey: 'customerName',
                header: 'Tên khách hàng',
                cell: ({ row }) => (
                    <div className='font-medium w-[300px] whitespace-normal'>
                        {row.original?.customerCatalog?.fullName ? row.original?.customerCatalog?.fullName : 'Chưa có thông tin'}
                    </div>
                )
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
                accessorKey: 'createdAt',
                header: 'Ngày lập',
                cell: ({ row }) => (
                    <div className=''>{row?.original?.quotationDate ? formatDate(row?.original?.quotationDate) : '--'}</div>
                )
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
            }
        ]

        // Phase Column
        baseColumns.push({
            accessorKey: 'phase',
            header: 'Giai đoạn',
            cell: ({ row }) => {
                const status = row.original.isActived
                let phase = ''
                let phaseColor = ''
                let dotColor = ''
                let isCompleted = false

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

                return (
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
                )
            }
        })

        // Status Column
        baseColumns.push({
            accessorKey: 'status',
            header: 'Trạng thái',
            cell: ({ row }) => {
                const status = row.original.isActived
                let statusText = ''
                let statusColor = ''
                let StatusIcon = null

                // Determine Status
                if ([0, 3, 5, 7].includes(status)) {
                    statusText = 'Chờ duyệt'
                    statusColor = 'text-orange-600'
                    StatusIcon = Clock
                } else if ([1, 4, 6, 8].includes(status)) {
                    statusText = 'Đã duyệt'
                    statusColor = 'text-green-600'
                    StatusIcon = CheckCircle
                } else if (status === 2) {
                    statusText = 'Đã hủy'
                    statusColor = 'text-red-600'
                    StatusIcon = Trash2Icon
                }

                return (
                    <div className={`flex items-center ${statusColor}`}>
                        {StatusIcon && <StatusIcon className='w-3 h-3 mr-1.5' />}
                        <span className='text-xs font-medium'>{statusText}</span>
                    </div>
                )
            }
        })

        baseColumns.push({
            id: 'actions',
            header: () => (
                <div className='text-center'>
                    <LangText langKey='ERP_DIA_ACTION' />
                </div>
            ),

            cell: ({ row }) => {
                const id = row.original.id
                // Chỉ hiển thị action tải xuống kết quả khi isActived === 8
                const isShowDownloadResult = row.original.isActived === 8

                return (
                    <div className='flex justify-center'>
                        <CustomDropdownMenu>
                            <CustomDropdownMenuTrigger asChild>
                                <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                    <MoreVertical className='size-4' />
                                </CustomButton>
                            </CustomDropdownMenuTrigger>
                            <CustomDropdownMenuContent align='end' className='rounded border-blue-400'>
                                <CustomDropdownMenuItem asChild>
                                    <div
                                        className='flex items-center gap-2 cursor-pointer text-orange-600'
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            onEdit(id, row?.original?.customerId)
                                        }}
                                    >
                                        <FilePenLine className='size-4 text-orange-600' />
                                        <span className='text-orange-600'>Chỉnh sửa</span>
                                    </div>
                                </CustomDropdownMenuItem>
                                <CustomDropdownMenuItem asChild>
                                    <div
                                        className='flex items-center gap-2 cursor-pointer'
                                        onClick={() => onDownLoad(row?.original?.id)}
                                    >
                                        <Download className='size-4 text-primary' />
                                        <span className='text-primary'>Tải xuống báo giá</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                {isShowDownloadResult && (
                                    <CustomDropdownMenuItem asChild>
                                        <div
                                            className='flex items-center gap-2 cursor-pointer'
                                            onClick={() => onDownLoadResult?.(row?.original?.id, row?.original?.receiptFileId)}
                                        >
                                            <Download className='size-4 text-green-600' />
                                            <span className='text-green-600'>Tải xuống phiếu kết quả</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                )}

                                <CustomDropdownMenuItem asChild>
                                    <div
                                        className='flex items-center gap-2 cursor-pointer'
                                        onClick={() => onViewHistory(row?.original?.id)}
                                    >
                                        <Clock className='size-4 text-blue-600' />
                                        <span className='text-blue-600'>Lịch sử giai đoạn</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                <>
                                    {/* Duyệt báo giá - Hiển thị khi status = 1 (Chờ duyệt) */}
                                    {row.original.isActived === QUOTATION_STATUS.PENDING && (
                                        <CustomDropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                onUpdateStatus({
                                                    id: row.original.id,
                                                    isActived: QUOTATION_STATUS.APPROVED
                                                })
                                            }}
                                        >
                                            <div className='flex items-center gap-2 text-green-600'>
                                                <CheckCircle className='size-4 text-green-600' />
                                                Duyệt báo giá
                                            </div>
                                        </CustomDropdownMenuItem>
                                    )}

                                    {/* Chuyển về chờ duyệt - Hiển thị khi status = 1 (Đã duyệt) hoặc 2 (Đã hủy) */}
                                    {(row.original.isActived === QUOTATION_STATUS.APPROVED ||
                                        row.original.isActived === QUOTATION_STATUS.CANCELLED) && (
                                        <CustomDropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                onUpdateStatus({
                                                    id: row.original.id,
                                                    isActived: QUOTATION_STATUS.PENDING
                                                })
                                            }}
                                        >
                                            <div className='flex items-center gap-2 text-orange-600'>
                                                <Clock className='size-4 text-orange-600' />
                                                Chuyển về chờ duyệt
                                            </div>
                                        </CustomDropdownMenuItem>
                                    )}
                                </>

                                <>
                                    {(row.original.isActived === QUOTATION_STATUS.PENDING ||
                                        row.original.isActived === QUOTATION_STATUS.APPROVED) && (
                                        <>
                                            <CustomDropdownMenuSeparator />
                                            <CustomDropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    onUpdateStatus({
                                                        id: row.original.id,
                                                        isActived: QUOTATION_STATUS.CANCELLED
                                                    })
                                                }}
                                            >
                                                <div className='flex items-center gap-2 text-destructive'>
                                                    <Trash2Icon className='size-4 mr-2 text-destructive' />
                                                    Hủy báo giá
                                                </div>
                                            </CustomDropdownMenuItem>
                                        </>
                                    )}
                                </>
                            </CustomDropdownMenuContent>
                        </CustomDropdownMenu>
                    </div>
                )
            }
        })

        return baseColumns
    }, [onEdit, onView, onUpdateStatus, onDownLoad, onDownLoadResult, onViewHistory, activeTab])

    return columns
}
