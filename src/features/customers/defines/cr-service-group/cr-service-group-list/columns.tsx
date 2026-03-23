import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { CusServiceGroupResType } from '../cr-service-group.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: CusServiceGroupResType) => void,
    onDelete: (bank: CusServiceGroupResType) => void
): ColumnDef<CusServiceGroupResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'sgName',
        header: () => <LangText langKey='Nhóm dịch vụ' />,
        cell: ({ row }) => <div className='text-left '>{row.original.sgName}</div>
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
