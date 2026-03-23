import type { ColumnDef } from '@tanstack/react-table'
import ActionButtons from '~/components/table-action-button'
import StatusBadge from '~/components/table-status'
import type { ManagementGroupResType } from '../cate-management-group.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (item: ManagementGroupResType) => void,
    onDelete: (item: ManagementGroupResType) => void
): ColumnDef<ManagementGroupResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'manGroupCode',
        header: 'Mã nhóm quản lý',
        cell: ({ row }) => <div className='text-left'>{row.getValue('manGroupCode')}</div>
    },
    {
        accessorKey: 'manGroupName',
        header: 'Tên nhóm quản lý',
        cell: ({ row }) => <div className='text-left'>{row.getValue('manGroupName')}</div>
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
