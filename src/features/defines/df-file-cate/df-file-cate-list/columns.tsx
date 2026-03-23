import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefineFileCateResType } from '../df-file-cate.type'

export const createColumns = (
    onEdit: (bank: DefineFileCateResType) => void,
    onDelete: (bank: DefineFileCateResType) => void
): ColumnDef<DefineFileCateResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'name',
        header: () => <LangText langKey='Tên danh mục tài liệu' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('name')}</div>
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
