import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { CusStatusResType } from '../cr-define-status.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: CusStatusResType) => void,
    onDelete: (bank: CusStatusResType) => void
): ColumnDef<CusStatusResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'cusStatusName',
        header: () => <LangText langKey='ERP_CR_STATUS_LIST' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('cusStatusName')}</div>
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
