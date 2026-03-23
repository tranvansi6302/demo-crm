import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { EmployeeRoleResType } from '../hr-define-employee-role.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (employeeRole: EmployeeRoleResType) => void,
    onDelete: (employeeRole: EmployeeRoleResType) => void
): ColumnDef<EmployeeRoleResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'empRoleCode',
        header: () => <LangText langKey='ERP_HR_EMP_ROLE_CODE' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('empRoleCode')}</div>
    },
    {
        accessorKey: 'empRoleName',
        header: () => <LangText langKey='ERP_HR_EMP_ROLE_NAME' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('empRoleName')}</div>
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
