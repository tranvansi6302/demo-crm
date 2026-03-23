import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { MaritalResType } from '../hr-define-marital.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (marital: MaritalResType) => void,
    onDelete: (marital: MaritalResType) => void
): ColumnDef<MaritalResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'maritalName',
        header: () => <LangText langKey='ERP_HR_MARITAL_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('maritalName')}</div>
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
