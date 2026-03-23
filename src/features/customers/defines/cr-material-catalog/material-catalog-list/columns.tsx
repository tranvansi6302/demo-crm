import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import type { MaterialDetailResType } from '../material-catalog.type'

export const createColumns = (
    onDelete: (material: MaterialDetailResType) => void,
    onEdit?: (material: MaterialDetailResType) => void
): ColumnDef<MaterialDetailResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-center text-gray-400'>{row.index + 1}</div>,
        size: 50
    },
    {
        accessorKey: 'materialsCode',
        header: () => <div className='text-left'>MHH</div>,
        cell: ({ row }) => <div className='text-left font-medium'>{row.getValue('materialsCode') || '-'}</div>,
        size: 100
    },
    {
        accessorKey: 'supplierName',
        header: () => <div className='text-left'>Nhà cung cấp</div>,
        cell: ({ row }) => <div className='text-left'>{row.original.supplierName || '-'}</div>,
        size: 150
    },
    {
        accessorKey: 'categoryName',
        header: () => <div className='text-left'>Phân loại</div>,
        cell: ({ row }) => <div className='text-left'>{row.original.categoryName || '-'}</div>,
        size: 120
    },
    {
        accessorKey: 'materialsName',
        header: () => <div className='text-left'>Tên hàng hóa</div>,
        cell: ({ row }) => <div className='text-left'>{row.getValue('materialsName') || '-'}</div>,
        size: 200
    },
    {
        accessorKey: 'quantity',
        header: () => <div className='text-right'>Số lượng nhập</div>,
        cell: ({ row }) => (
            <div className='text-right font-medium'>
                {row.original.quantity ? Number(row.original.quantity).toLocaleString('vi-VN') : '0'}
            </div>
        ),
        size: 120
    },
    {
        accessorKey: 'unitPrice',
        header: () => <div className='text-right'>Đơn giá</div>,
        cell: ({ row }) => (
            <div className='text-right'>
                {row.original.unitPrice
                    ? Number(row.original.unitPrice).toLocaleString('vi-VN', {
                          style: 'currency',
                          currency: 'VND'
                      })
                    : '0 ₫'}
            </div>
        ),
        size: 120
    },
    {
        accessorKey: 'totalPrice',
        header: () => <div className='text-right'>Tổng tiền</div>,
        cell: ({ row }) => {
            const quantity = Number(row.original.quantity) || 0
            const unitPrice = Number(row.original.unitPrice) || 0
            const total = quantity * unitPrice
            return (
                <div className='text-right font-medium'>
                    {total.toLocaleString('vi-VN', {
                        style: 'currency',
                        currency: 'VND'
                    })}
                </div>
            )
        },
        size: 130
    },
    {
        accessorKey: 'tax',
        header: () => <div className='text-right'>Thuế (%)</div>,
        cell: ({ row }) => <div className='text-right'>{row.original.tax ? `${row.original.tax}%` : '0%'}</div>,
        size: 80
    },
    {
        accessorKey: 'finalAmount',
        header: () => <div className='text-right'>Thành tiền</div>,
        cell: ({ row }) => {
            const quantity = Number(row.original.quantity) || 0
            const unitPrice = Number(row.original.unitPrice) || 0
            const tax = Number(row.original.tax) || 0
            const total = quantity * unitPrice
            const finalAmount = total + (total * tax) / 100
            return (
                <div className='text-right font-semibold text-primary'>
                    {finalAmount.toLocaleString('vi-VN', {
                        style: 'currency',
                        currency: 'VND'
                    })}
                </div>
            )
        },
        size: 140
    },
    {
        id: 'actions',
        header: () => <div className='text-center'>Thao tác</div>,
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        },
        size: 100
    }
]
