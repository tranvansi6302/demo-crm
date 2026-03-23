import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { CusScaleResType } from '../cr-define-scale.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: CusScaleResType) => void,
    onDelete: (bank: CusScaleResType) => void
): ColumnDef<CusScaleResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'cusScaleName',
        header: () => <LangText langKey='ERP_CR_SCALE_LIST' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('cusScaleName')}</div>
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
