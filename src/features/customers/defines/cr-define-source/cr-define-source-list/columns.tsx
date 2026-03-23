import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { CusSourceResType } from '../cr-define-source.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: CusSourceResType) => void,
    onDelete: (bank: CusSourceResType) => void
): ColumnDef<CusSourceResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'cusSourceName',
        header: () => {
            return (
                <div>
                    <LangText langKey='ERP_CR_SOURCE_LIST' />
                </div>
            )
        },
        cell: ({ row }) => <div className='text-left'>{row.getValue('cusSourceName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => {
            return (
                <div>
                    <LangText langKey='ERP_COMMON_STATUS' />
                </div>
            )
        },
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
