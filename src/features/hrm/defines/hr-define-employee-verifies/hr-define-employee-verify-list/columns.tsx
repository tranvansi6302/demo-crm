import type { ColumnDef } from '@tanstack/react-table'
import { CheckIcon } from 'lucide-react'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import type { EmployeeVerifyResType } from '../hr-define-employee-verify.type'
import LangText from '~/components/lang-text'

export const createColumns = (
    onEdit: (employeeVerify: EmployeeVerifyResType) => void,
    onDelete: (employeeVerify: EmployeeVerifyResType) => void
): ColumnDef<EmployeeVerifyResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'employee',
        header: () => <LangText langKey='ERP_HR_EMP_FORM_EMP_CODE' />,
        cell: ({ row }) => <div className='text-left'>{row.original.employee?.empCode || 'N/A'}</div>
    },
    {
        accessorKey: 'employee',
        header: () => <LangText langKey='ERP_EMP_VERIFY_EMP_NAME' />,
        cell: ({ row }) => {
            const emp = row.original.employee
            return <div className='text-left'>{emp ? `${emp.empFirstName} ${emp.empLastName}` : 'N/A'}</div>
        }
    },
    {
        accessorKey: 'verImage',
        header: () => <LangText langKey='ERP_EMP_VERIFY_IMAGE' />,
        cell: ({ row }) => (
            <div className='flex items-center gap-3'>
                {row.original.verImage ? (
                    <>
                        <div className='relative w-10 h-10 shrink-0'>
                            <img src={row.original.verImage} alt='Verify' className='w-full h-full rounded-full object-cover' />
                            <div className='absolute bottom-0 right-0 bg-green-500 rounded-full p-0.5 border-2 border-white'>
                                <CheckIcon className='w-2.5 h-2.5 text-white' />
                            </div>
                        </div>
                        <span className='text-xs text-green-600 font-medium mt-[22px]'>Đã xác thực</span>
                    </>
                ) : (
                    <span className='text-gray-400'>Chưa có ảnh</span>
                )}
            </div>
        )
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActive = row.original.isActived === 1
            return <TableStatus isActive={isActive} />
        }
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
