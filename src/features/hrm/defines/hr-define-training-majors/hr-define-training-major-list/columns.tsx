import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { TrainingMajorResType } from '../hr-define-training-major.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (trainingMajor: TrainingMajorResType) => void,
    onDelete: (trainingMajor: TrainingMajorResType) => void
): ColumnDef<TrainingMajorResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'trainingMajorName',
        header: () => <LangText langKey='ERP_HR_TRAIN_MAJOR_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('trainingMajorName')}</div>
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
