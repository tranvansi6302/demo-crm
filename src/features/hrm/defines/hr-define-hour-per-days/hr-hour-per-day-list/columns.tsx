import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { HourPerDayResType } from '../hr-hour-per-day.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (hourPerDay: HourPerDayResType) => void,
    onDelete: (hourPerDay: HourPerDayResType) => void
): ColumnDef<HourPerDayResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'day',
        header: () => <LangText langKey='ERP_HR_H_PER_DAY_SESSION' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('day')}</div>
    },
    {
        accessorKey: 'timeFrom',
        header: () => <LangText langKey='ERP_HR_H_PER_DAY_START' />,
        cell: ({ row }) => <div className='text-left font-mono'>{row.getValue('timeFrom')}</div>
    },
    {
        accessorKey: 'timeTo',
        header: () => <LangText langKey='ERP_HR_H_PER_DAY_END' />,
        cell: ({ row }) => <div className='text-left font-mono'>{row.getValue('timeTo')}</div>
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
