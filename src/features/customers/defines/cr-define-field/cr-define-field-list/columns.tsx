import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { FieldResType } from '../cr-define-field.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: FieldResType) => void,
    onDelete: (bank: FieldResType) => void
): ColumnDef<FieldResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'cusFieldName',
        header: () => <LangText langKey='ERP_CR_FIELD_LIST' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('cusFieldName')}</div>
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
