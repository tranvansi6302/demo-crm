import type { ColumnDef } from '@tanstack/react-table'
import ActionButtons from '~/components/table-action-button'
import type { PositionResType } from '../cate-position.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (item: PositionResType) => void,
    onDelete: (item: PositionResType) => void
): ColumnDef<PositionResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'positionCode',
        header: () => <LangText langKey='ERP_POSITION_CODE_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('positionCode')}</div>
    },
    {
        accessorKey: 'positionName',
        header: () => <LangText langKey='ERP_POSITION_NAME_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('positionName')}</div>
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <ActionButtons item={item} onEdit={onEdit} onDelete={onDelete} />
        }
    }
]
