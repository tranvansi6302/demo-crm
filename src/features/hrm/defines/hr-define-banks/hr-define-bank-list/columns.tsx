import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { BankResType } from '../hr-define-bank.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (bank: BankResType) => void,
    onDelete: (bank: BankResType) => void
): ColumnDef<BankResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'bankName',
        header: () => <LangText langKey='ERP_HR_BANK_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('bankName')}</div>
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
