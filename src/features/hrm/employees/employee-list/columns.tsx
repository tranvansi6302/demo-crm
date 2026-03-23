import type { ColumnDef } from '@tanstack/react-table'
import { ArrowUpAZ, Check, EyeIcon, MoreVertical, Pencil, Power, PowerOff, Trash2Icon, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import { cn } from '~/utils/cns'
import { toTitleCase } from '~/utils/format'
import type { EmployeeResType } from '../employee.type'

export const columns: ColumnDef<EmployeeResType>[] = [
    // {
    //     id: 'select',
    //     header: ({ table }) => (
    //         <CustomCheckbox
    //             checked={table.getIsAllPageRowsSelected()}
    //             onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
    //             aria-label='Select all'
    //         />
    //     ),
    //     cell: ({ row }) => (
    //         <CustomCheckbox
    //             checked={row.getIsSelected()}
    //             onCheckedChange={(value) => row.toggleSelected(!!value)}
    //             aria-label='Select row'
    //         />
    //     ),
    //     enableSorting: false,
    //     enableHiding: false
    // },
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },

    {
        accessorKey: 'empCode',
        header: () => <LangText langKey='ERP_HR_EMP_FORM_EMP_CODE' />,
        cell: ({ row }) => {
            const employee = row?.original
            return (
                <Link
                    to={`/hrm/employee-view/${employee?.id}`}
                    className='text-left flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline'
                >
                    <div className='flex items-center gap-2'>
                        <img
                            src={employee?.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'}
                            alt={employee?.empFirstName + ' ' + employee?.empLastName}
                            className='size-5 rounded-full object-contain'
                        />
                    </div>
                    <span className='font-medium uppercase'>{employee?.empCode}</span>
                </Link>
            )
        }
    },
    // {
    //     id: 'account',
    //     header: 'Tài khoản',
    //     cell: ({ row }) => {
    //         const employee = row?.original?.isUserAccount
    //         return (
    //             <div className='text-left text-gray-400'>
    //                 {row?.original?.empCode === 'erp.nimda' ? (
    //                     <UserStar className='size-5 text-green-600' />
    //                 ) : (
    //                     <button
    //                         className={`size-5  rounded-full flex items-center justify-center ${
    //                             employee ? 'bg-green-50' : 'bg-gray-100'
    //                         }`}
    //                     >
    //                         {employee ? (
    //                             <Check className='h-3.5 w-3.5  text-green-500' />
    //                         ) : (
    //                             <X className='h-3.5 w-3.5  text-gray-600' />
    //                         )}
    //                     </button>
    //                 )}
    //             </div>
    //         )
    //     }
    // },
    {
        accessorKey: 'empFirstName',
        header: () => <LangText langKey='ERP_HR_TB_FIRST_NAME' />,
        cell: ({ row }) => {
            const employee = row?.original
            return (
                <div className='flex items-center gap-2'>
                    <div className='flex flex-col'>
                        <span className='font-medium'>{toTitleCase(employee?.empFirstName)}</span>
                    </div>
                </div>
            )
        }
    },
    {
        accessorKey: 'empLastName',
        header: ({ table }) => {
            const meta = table.options.meta as {
                sortBy?: string
                onSort?: (column: string) => void
            }
            return (
                <div
                    className='flex items-center gap-1 cursor-pointer hover:bg-accent/50 p-1 rounded transition-colors'
                    onClick={() => meta?.onSort?.('empLastName')}
                >
                    <LangText langKey='ERP_HR_TB_LAST_NAME' />
                    <ArrowUpAZ
                        className={cn(
                            'h-4 w-4',
                            meta?.sortBy === 'empLastName asc' ? 'text-foreground' : 'text-muted-foreground'
                        )}
                    />
                </div>
            )
        },
        cell: ({ row }) => {
            const employee = row?.original
            return (
                <div className='flex items-center gap-2'>
                    <div className='flex flex-col'>
                        <span className='font-medium'>{toTitleCase(employee?.empLastName)}</span>
                    </div>
                </div>
            )
        }
    },

    {
        accessorKey: 'empEmail',
        header: () => <LangText langKey='ERP_HR_TB_EMAIL' />,
        cell: ({ row }) => {
            const email = row?.original?.empEmail || '--'
            return (
                <a href={`mailto:${email}`} className='text-blue-600 hover:text-blue-800 hover:underline'>
                    {email}
                </a>
            )
        }
    },
    {
        accessorKey: 'empTel',
        header: () => <LangText langKey='ERP_HR_TB_PHONE' />,
        cell: ({ row }) => <div className='text-left'>{row?.original?.empTel}</div>
    },
    // {
    //     accessorKey: 'employeeCompanyName',
    //     header: () => <LangText langKey='ERP_HR_EMP_FORM_DEPARTMENT' />,
    //     cell: ({ row }) => {
    //         // TODO: Cập nhật khi có thông tin phòng ban từ API
    //         const employeeCompanyName = (row.original as any)?.employeeCompanyDepartment?.[0]?.departmentName || '--'
    //         return <div className='text-left'>{employeeCompanyName ?? '--'}</div>
    //     }
    // },
    {
        accessorKey: 'empRoleName',
        header: () => <LangText langKey='ERP_HR_EMP_FORM_ROLE' />,
        cell: ({ row }) => <div className='text-left'>{row?.original?.empRoleName ?? '--'}</div>
    },

    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const status = row?.original?.isActived // 0 | 1 | 2

            let icon = null
            let label = ''
            let color = ''

            switch (status) {
                case 1:
                    icon = <Check className='size-3.5' />
                    label = 'Đang làm việc'
                    color = 'text-green-600'
                    break

                case 0:
                    icon = <X className='size-3.5' />
                    label = 'Ngừng làm việc'
                    color = 'text-gray-500'
                    break

                case 2:
                    icon = <Trash2Icon className='size-3.5' />
                    label = 'Đã xoá'
                    color = 'text-red-500'
                    break

                default:
                    icon = <X className='size-3.5' />
                    label = '-'
                    color = 'text-gray-500'
                    break
            }

            return (
                <div className={cn('font-medium flex items-center gap-2', color)}>
                    {icon}
                    {label}
                </div>
            )
        }
    },
    {
        id: 'actions',
        header: () => (
            <div className='text-center'>
                <LangText langKey='ERP_DIA_ACTION' />
            </div>
        ),

        cell: ({ row, table }) => {
            const { canDelete, canEdit } = usePermission()
            // Removed console.log for performance
            const employee = row?.original
            const meta = table.options.meta as {
                onDeactivate?: (id: number, name: string, code: string, isActived: 0 | 1 | 2) => void
                onDelete?: (id: number, name: string, code: string, isActived: 0 | 1 | 2) => void
                onActivate?: (id: number) => void
            }

            return (
                <div className='flex justify-center'>
                    <CustomDropdownMenu>
                        <CustomDropdownMenuTrigger asChild>
                            <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                <MoreVertical className='size-4' />
                            </CustomButton>
                        </CustomDropdownMenuTrigger>
                        <CustomDropdownMenuContent align='end'>
                            <div className='flex items-center gap-3 p-2 border-b border-gray-100 dark:border-gray-800 mb-1 min-w-[200px]'>
                                <div className='h-9 w-9 rounded-full overflow-hidden border border-gray-200 shrink-0'>
                                    <img
                                        src={employee?.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'}
                                        alt={employee?.empFirstName + ' ' + employee?.empLastName}
                                        className='h-full w-full object-contain'
                                        onError={(e) => {
                                            e.currentTarget.src = 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
                                        }}
                                    />
                                </div>
                                <div className='flex flex-col min-w-0'>
                                    <span className='font-medium text-sm truncate'>
                                        {employee?.empFirstName + ' ' + employee?.empLastName}
                                    </span>
                                    <span className='text-xs text-muted-foreground truncate'>{employee?.empCode}</span>
                                </div>
                            </div>
                            <CustomDropdownMenuItem asChild>
                                <Link
                                    to={`/hrm/employee-view/${employee?.id}`}
                                    className='flex items-center gap-2 cursor-pointer'
                                >
                                    <EyeIcon className='size-4' />
                                    <LangText langKey='ERP_COMMON_VIEW_DETAIL' />
                                </Link>
                            </CustomDropdownMenuItem>
                            {canEdit && (
                                <>
                                    <CustomDropdownMenuItem asChild>
                                        <Link
                                            to={`/hrm/employee-edit/${employee?.id}`}
                                            className='flex items-center gap-2 cursor-pointer'
                                        >
                                            <Pencil className='size-4' />
                                            <LangText langKey='ERP_COMMON_MODIFY' />
                                        </Link>
                                    </CustomDropdownMenuItem>
                                    <CustomDropdownMenuSeparator />
                                </>
                            )}
                            <div className=''>
                                {canEdit && (
                                    <>
                                        {employee?.isActived === 0 ? (
                                            <CustomDropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    meta?.onActivate?.(employee?.id)
                                                }}
                                            >
                                                <div className='flex items-center gap-2 text-green-600'>
                                                    <Power className='size-4 mr-2 text-green-600' />
                                                    <LangText langKey='ERP_CR_ACTION_ACTIVE_AGAIN' />
                                                </div>
                                            </CustomDropdownMenuItem>
                                        ) : (
                                            <>
                                                {employee?.isActived === 1 && (
                                                    <CustomDropdownMenuItem
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            meta?.onDeactivate?.(
                                                                employee?.id,
                                                                `${employee?.empFirstName} ${employee?.empLastName}`,
                                                                employee?.empCode,
                                                                employee?.isActived
                                                            )
                                                        }}
                                                    >
                                                        <div className='flex items-center gap-2 text-orange-600'>
                                                            <PowerOff className='size-4 mr-2 text-orange-600' />
                                                            Ngừng làm việc
                                                        </div>
                                                    </CustomDropdownMenuItem>
                                                )}
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                            {/* {canDelete && (
                                <CustomDropdownMenuItem
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        meta?.onDelete?.(
                                            employee?.id,
                                            `${employee?.empFirstName} ${employee?.empLastName}`,
                                            employee?.empCode,
                                            employee?.isActived
                                        )
                                    }}
                                >
                                    <div className='flex items-center gap-2 text-destructive'>
                                        <Trash2Icon className='size-4 mr-2 text-destructive' />
                                        Xóa
                                    </div>
                                </CustomDropdownMenuItem>
                            )} */}
                        </CustomDropdownMenuContent>
                    </CustomDropdownMenu>
                </div>
            )
        }
    }
]
