import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { NationResType } from '../hr-define-nation.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (nation: NationResType) => void,
    onDelete: (nation: NationResType) => void
): ColumnDef<NationResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'nationName',
        header: () => <LangText langKey='ERP_HR_NATION_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('nationName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: () => <TableStatus isActive={true} />
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
