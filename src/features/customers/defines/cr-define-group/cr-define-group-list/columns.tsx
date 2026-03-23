import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { CusGroupResType } from '../cr-define-group.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: CusGroupResType) => void,
    onDelete: (bank: CusGroupResType) => void
): ColumnDef<CusGroupResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'cusGroupName',
        header: () => <LangText langKey='ERP_CR_GROUP_LIST' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('cusGroupName')}</div>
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
