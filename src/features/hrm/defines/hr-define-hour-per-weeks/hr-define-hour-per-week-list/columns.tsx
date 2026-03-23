import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { HourPerWeekResType } from '../hr-define-hour-per-week.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (hourPerWeek: HourPerWeekResType) => void,
    onDelete: (hourPerWeek: HourPerWeekResType) => void
): ColumnDef<HourPerWeekResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'day',
        header: () => <LangText langKey='ERP_HR_H_PER_WEEK_TITLE' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('day')}</div>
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
