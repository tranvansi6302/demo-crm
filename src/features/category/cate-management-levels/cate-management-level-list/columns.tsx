import type { ColumnDef } from '@tanstack/react-table'
import ActionButtons from '~/components/table-action-button'
import StatusBadge from '~/components/table-status'
import type { ManagementLevelResType } from '../cate-management-level.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (item: ManagementLevelResType) => void,
    onDelete: (item: ManagementLevelResType) => void
): ColumnDef<ManagementLevelResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'manLevelCode',
        header: 'Mã cấp bậc',
        cell: ({ row }) => <div className='text-left'>{row.getValue('manLevelCode')}</div>
    },
    {
        accessorKey: 'manLevelName',
        header: 'Tên cấp bậc',
        cell: ({ row }) => <div className='text-left'>{row.getValue('manLevelName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row?.original?.isActived
            return <StatusBadge isActive={isActived} />
        }
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <ActionButtons item={item} onEdit={onEdit} onDelete={onDelete} />
        }
    }
]
