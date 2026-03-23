import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { ContractTypeResType } from '../hr-define-contract-type.type'
import LangText from '~/components/lang-text'
export const createColumns = (
    onEdit: (contractType: ContractTypeResType) => void,
    onDelete: (contractType: ContractTypeResType) => void
): ColumnDef<ContractTypeResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'contractTypeCode',
        header: 'Mã loại hợp đồng',
        cell: ({ row }) => <div className='text-left'>{row.getValue('contractTypeCode')}</div>
    },
    {
        accessorKey: 'contractTypeName',
        header: 'Tên loại hợp đồng',
        cell: ({ row }) => <div className='text-left'>{row.getValue('contractTypeName')}</div>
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
