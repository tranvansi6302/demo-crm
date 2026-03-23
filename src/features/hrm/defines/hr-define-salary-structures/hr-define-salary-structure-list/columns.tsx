import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { SalaryStructureResType } from '../hr-define-salary-structure.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (salaryStructure: SalaryStructureResType) => void,
    onDelete: (salaryStructure: SalaryStructureResType) => void
): ColumnDef<SalaryStructureResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'salaryStructCode',
        header: () => <LangText langKey='ERP_HR_SALARY_CODE' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('salaryStructCode')}</div>
    },
    {
        accessorKey: 'salaryStructName',
        header: () => <LangText langKey='ERP_HR_SALARY_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('salaryStructName')}</div>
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
