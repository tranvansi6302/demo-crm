import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { DegreeResType } from '../hr-define-degree.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (degree: DegreeResType) => void,
    onDelete: (degree: DegreeResType) => void
): ColumnDef<DegreeResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },

    {
        accessorKey: 'degreeName',
        header: () => <LangText langKey='ERP_HR_DEGREE_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('degreeName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: () => {
            return <TableStatus isActive={true} />
        }
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
