import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { ReligionResType } from '../hr-define-religion.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (religion: ReligionResType) => void,
    onDelete: (religion: ReligionResType) => void
): ColumnDef<ReligionResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'religionName',
        header: () => <LangText langKey='ERP_HR_RELIGION_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('religionName')}</div>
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
