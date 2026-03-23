import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import type { PurchaseOrderResType } from '../material-catalog.type'

export const createPurchaseOrderColumns = (
    onDelete: (order: PurchaseOrderResType) => void,
    onEdit?: (order: PurchaseOrderResType) => void
): ColumnDef<PurchaseOrderResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-center text-gray-400'>{row.index + 1}</div>,
        size: 50
    },
    {
        accessorKey: 'orderCode',
        header: () => <div className='text-left'>Mã đơn</div>,
        cell: ({ row }) => <div className='text-left font-medium'>{row.getValue('orderCode') || '-'}</div>,
        size: 120
    },
    {
        accessorKey: 'orderDate',
        header: () => <div className='text-left'>Ngày tạo hóa đơn</div>,
        cell: ({ row }) => {
            const timestamp = row.getValue('orderDate') as number
            if (!timestamp) return <div className='text-left'>-</div>
            const date = new Date(timestamp * 1000)
            return (
                <div className='text-left'>
                    {date.toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    })}
                </div>
            )
        },
        size: 150
    },
    {
        accessorKey: 'supplierId',
        header: () => <div className='text-left'>Nhà cung cấp</div>,
        cell: ({ row }) => {
            const supplierName = (row.original as any).supplierCatalogDTO?.name || '-'
            return <div className='text-left'>{supplierName}</div>
        },
        size: 200
    },
    {
        accessorKey: 'ordTotalPayment',
        header: () => <div className='text-right'>Tổng tiền</div>,
        cell: ({ row }) => (
            <div className='text-right font-semibold text-primary'>
                {Number(row.getValue('ordTotalPayment') || 0).toLocaleString('vi-VN', {
                    style: 'currency',
                    currency: 'VND'
                })}
            </div>
        ),
        size: 150
    },
    {
        accessorKey: 'isActived',
        header: () => <div className='text-center'>Trạng thái</div>,
        cell: ({ row }) => {
            const isActived = row.getValue('isActived') as number
            const statusMap: Record<number, { label: string; className: string }> = {
                0: { label: 'Ngừng hoạt động', className: 'text-yellow-600' },
                1: { label: 'Hoạt động', className: 'text-green-600' },
                2: { label: 'Đã xóa', className: 'text-red-600' }
            }
            const status = statusMap[isActived] || statusMap[1]
            return <div className={`text-center ${status.className}`}>{status.label}</div>
        },
        size: 120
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
