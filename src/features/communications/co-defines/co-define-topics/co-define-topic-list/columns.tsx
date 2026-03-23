import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { TopicResType } from '../co-define-topic.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (topic: TopicResType) => void,
    onDelete: (topic: TopicResType) => void
): ColumnDef<TopicResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'tpName',
        header: 'Tên chủ đề',
        cell: ({ row }) => <div className='text-left'>{row.getValue('tpName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row?.original?.isActived
            return <TableStatus isActive={isActived} />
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
