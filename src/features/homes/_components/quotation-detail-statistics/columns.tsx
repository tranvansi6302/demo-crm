import type { ColumnDef } from '@tanstack/react-table'

import type { QuotationDetailResType } from '../../home.type'
import { formatCurrency, formatDate } from '~/utils/format'

export const createColumns = (): ColumnDef<QuotationDetailResType>[] => [
    {
        id: '#',
        header: 'Stt',
        cell: ({ row }) => <div className='text-center text-gray-400'>{row.index + 1}</div>,
        meta: {
            className:
                'sticky left-0 z-20 bg-white dark:bg-[#18181B] w-[50px] min-w-[50px] max-w-[50px] border-r border-gray-200 dark:border-gray-700'
        }
    },
    {
        accessorKey: 'customerCode',
        header: 'Mkh',
        cell: ({ row }) => <div className='text-left font-medium'>{row.original.customerCode || '--'}</div>,
        meta: {
            className:
                'sticky left-[50px] z-20 bg-white dark:bg-[#18181B] w-[130px] min-w-[130px] max-w-[130px] border-r border-gray-200 dark:border-gray-700'
        }
    },
    {
        accessorKey: 'srCode',
        header: 'Mkh tkm',
        cell: ({ row }) => <div className='text-left font-medium'>{row.original.srCode || '--'}</div>,
        meta: {
            className:
                'sticky left-[180px] z-20 bg-white dark:bg-[#18181B] w-[130px] min-w-[130px] max-w-[130px] border-r border-gray-200 dark:border-gray-700'
        }
    },
    {
        accessorKey: 'customerName',
        header: 'Tên KH',
        cell: ({ row }) => <div className='text-left font-medium'>{row.original.customerName || '--'}</div>,
        meta: {
            className:
                'sticky left-[310px] z-20 bg-white dark:bg-[#18181B] w-[250px] min-w-[250px] max-w-[250px] shadow-[4px_0_5px_-2px_rgba(0,0,0,0.1)] border-r border-gray-200 dark:border-gray-700'
        }
    },
    {
        accessorKey: 'groupTotalBeforeTax',
        header: () => <div className='text-right'>Doanh thu</div>,
        cell: ({ row }) => (
            <div className='text-right font-semibold'>
                {row.original.groupTotalBeforeTax ? formatCurrency(row.original.groupTotalBeforeTax) : 0}
            </div>
        )
    },
    {
        accessorKey: 'taxAmount',
        header: () => <div className='text-right'>Số tiền VAT</div>,
        cell: ({ row }) => <div className='text-right'>{row.original.taxAmount ? formatCurrency(row.original.taxAmount) : 0}</div>
    },
    {
        accessorKey: 'sampleCounts',
        header: () => <div className='text-right'>Số mẫu nhận</div>,
        cell: ({ row }) => <div className='text-right'>{row.original.sampleCounts || '--'}</div>
    },
    {
        accessorKey: 'returnDate',
        header: 'Ngày trả kết quả',
        cell: ({ row }) => <div className='text-left'>{row.original.returnDate ? formatDate(row.original.returnDate) : '--'}</div>
    },
    {
        accessorKey: 'totalSubcontractPrice',
        header: () => <div className='text-right'>Thầu phụ</div>,
        cell: ({ row }) => (
            <div className='text-right'>
                {row.original.totalSubcontractPrice ? formatCurrency(row.original.totalSubcontractPrice) : 0}
            </div>
        )
    },
    {
        accessorKey: 'totalContractorPrice',
        header: () => <div className='text-right'>Gửi thầu</div>,
        cell: ({ row }) => (
            <div className='text-right'>
                {row.original.totalContractorPrice ? formatCurrency(row.original.totalContractorPrice) : 0}
            </div>
        )
    },
    {
        accessorKey: 'taxValue',
        header: () => <div className='text-right'>Vat</div>,
        cell: ({ row }) => <div className='text-right'>{row.original.taxValue ? formatCurrency(row.original.taxValue) : 0}</div>
    },
    {
        accessorKey: 'groupSubTotal',
        header: () => <div className='text-right'>Giá</div>,
        cell: ({ row }) => (
            <div className='text-right'>{row.original.groupSubTotal ? formatCurrency(row.original.groupSubTotal) : 0}</div>
        )
    },
    {
        accessorKey: 'groupAmountAfterDiscount',
        header: () => <div className='text-right'>Số tiền sau giảm giá</div>,
        cell: ({ row }) => {
            const val = row.original.groupAmountAfterDiscount
            return <div className='text-right'>{val ? formatCurrency(val) : 0}</div>
        }
    },
    {
        accessorKey: 'groupDiscount',
        header: () => <div className='text-right'>Số tiền giảm giá</div>,
        cell: ({ row }) => (
            <div className='text-right text-red-600'>
                {row.original.groupDiscount ? formatCurrency(row.original.groupDiscount) : 0}
            </div>
        )
    },
    {
        accessorKey: 'discountRate',
        header: () => <div className='text-right'>Chiết khấu %</div>,
        cell: ({ row }) => <div className='text-right'>{row.original.discountRate ? row.original.discountRate : 0}</div>
    },
    {
        id: 'testFastUrgent',
        header: () => <div className='text-right'>Test nhanh/ Test khẩn</div>,
        cell: ({ row }) => {
            const val = (row.original.fastTestAmount || 0) + (row.original.urgentTestAmount || 0)
            return <div className='text-right'>{val ? formatCurrency(val) : 0}</div>
        }
    },
    {
        accessorKey: 'surchargeAmount',
        header: () => <div className='text-right'>Phụ phí</div>,
        cell: ({ row }) => (
            <div className='text-right'>{row.original.surchargeAmount ? formatCurrency(row.original.surchargeAmount) : 0}</div>
        )
    },
    {
        id: 'otherCost',
        header: () => <div className='text-right'>Chi phí khác</div>,
        cell: ({ row }) => {
            const val = row.original.taxValue === 8 ? row.original.groupTotalBeforeTax : 0
            return <div className='text-right'>{val ? formatCurrency(val) : 0}</div>
        }
    },
    {
        accessorKey: 'quotationPublicationCost',
        header: () => <div className='text-right'>Chi phí công bố</div>,
        cell: ({ row }) => {
            const val = row.original.quotationPublicationCost
            return <div className='text-right'>{val ? formatCurrency(val) : 0}</div>
        }
    },
    {
        accessorKey: 'amountReceivable',
        header: () => <div className='text-right'>Giá phải thu của khách</div>,
        cell: ({ row }) => (
            <div className='text-right font-bold'>
                {row.original.amountReceivable ? formatCurrency(row.original.amountReceivable) : 0}
            </div>
        )
    },
    {
        accessorKey: 'quotationCode',
        header: 'Bb bg',
        cell: ({ row }) => <div className='text-left'>{row.original.quotationCode || '--'}</div>
    }
]
