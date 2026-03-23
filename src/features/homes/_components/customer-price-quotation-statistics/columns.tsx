import type { ColumnDef } from '@tanstack/react-table'
import LangText from '~/components/lang-text'
import type { CustomerRevenueResType } from '../../home.type'
import { formatCurrency } from '~/utils/format'

export const createColumns = (): ColumnDef<CustomerRevenueResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'customerName',
        header: () => <LangText langKey='Tên khách hàng' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('customerName') ? row.getValue('customerName') : '--'}</div>
    },
    {
        accessorKey: 'address',
        header: () => <LangText langKey='Địa chỉ' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('address') ? row.getValue('address') : '--'}</div>
    },
    {
        accessorKey: 'telContact',
        header: () => <LangText langKey='Điện thoại' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('telContact') ? row.getValue('telContact') : '--'}</div>
    },
    {
        accessorKey: 'contactFax',
        header: () => <LangText langKey='Fax' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('contactFax') ? row.getValue('contactFax') : '--'}</div>
    },
    {
        accessorKey: 'totalQuotations',
        header: () => <LangText langKey='Số báo giá' className='text-right block' />,
        cell: ({ row }) => (
            <div className='text-right font-medium'>
                {row.getValue<number>('totalQuotations') ? row.getValue<number>('totalQuotations') : '--'}
            </div>
        )
    },
    {
        accessorKey: 'totalRevenue',
        header: () => <LangText langKey='Doanh thu' className='text-right block' />,
        cell: ({ row }) => (
            <div className='text-right font-semibold'>
                {row.getValue<number>('totalRevenue') ? formatCurrency(row.getValue<number>('totalRevenue')) : '--'}
            </div>
        )
    }
]
