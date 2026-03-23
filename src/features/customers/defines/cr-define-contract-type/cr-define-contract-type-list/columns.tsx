import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { CustomerContractTypeResType } from '../cr-define-contract-type.type'

export const createColumns = (
    onEdit: (bank: CustomerContractTypeResType) => void,
    onDelete: (bank: CustomerContractTypeResType) => void
): ColumnDef<CustomerContractTypeResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'name',
        header: () => <LangText langKey='Tên loại hợp đồng' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('name') ? row.getValue('name') : '--'}</div>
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
