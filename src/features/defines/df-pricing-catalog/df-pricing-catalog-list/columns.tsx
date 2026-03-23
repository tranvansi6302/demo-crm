import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefinePricingCatalogResType } from '../df-pricing-catalog.type'
import { formatCurrency } from '~/utils/format'

export const createColumns = (
    onEdit: (bank: DefinePricingCatalogResType) => void,
    onDelete: (bank: DefinePricingCatalogResType) => void
): ColumnDef<DefinePricingCatalogResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'pricCode',
        header: () => <LangText langKey='Mã bảng giá' />,
        cell: ({ row }) => <div className='text-left flex gap-2'>{row.getValue('pricCode')}</div>
    },
    {
        accessorKey: 'pricPricingVnd',
        header: () => <LangText langKey='Mức giá' />,
        cell: ({ row }) => (
            <div className='text-left'>
                {row.getValue('pricPricingVnd') ? formatCurrency(row.getValue('pricPricingVnd')) : ''}
            </div>
        )
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => <TableStatus isActive={row?.getValue('isActived')} />
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
