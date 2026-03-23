import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefineTestMethodResType } from '../df-test-method-catalog.type'

export const createColumns = (
    onEdit: (bank: DefineTestMethodResType) => void,
    onDelete: (bank: DefineTestMethodResType) => void
): ColumnDef<DefineTestMethodResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'tmCode',
        header: () => <LangText langKey='ERP_ANALYSIS_METHOD_CODE_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('tmCode')}</div>
    },
    {
        accessorKey: 'tmName',
        header: () => <LangText langKey='ERP_ANALYSIS_METHOD_NAME_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('tmName')}</div>
    },
    {
        accessorKey: 'tmDescription',
        header: () => <LangText langKey='ERP_DES' />,
        cell: ({ row }) => (
            <div className='text-left truncate max-w-[300px] text-muted-foreground'>{row.getValue('tmDescription')}</div>
        )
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
