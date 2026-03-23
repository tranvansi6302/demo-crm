import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { CusServiceTypeResType } from '../cr-service-type.type'

export const createColumns = (
    onEdit: (employeeRole: CusServiceTypeResType) => void,
    onDelete: (employeeRole: CusServiceTypeResType) => void
): ColumnDef<CusServiceTypeResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'stCode',
        header: () => <LangText langKey='Mã phân loại' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('stCode')}</div>
    },
    {
        accessorKey: 'stName',
        header: () => <LangText langKey='Tên phân loại' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('stName')}</div>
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
