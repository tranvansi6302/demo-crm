import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefineUnitResType } from '../df-unit.type'

export const createColumns = (
    onEdit: (bank: DefineUnitResType) => void,
    onDelete: (bank: DefineUnitResType) => void
): ColumnDef<DefineUnitResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'untName',
        header: () => <LangText langKey='ERP_UNIT_NAME_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('untName')}</div>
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
