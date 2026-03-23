import type { ColumnDef } from '@tanstack/react-table'
import { Check, EyeIcon, FileLock, KeyRound, MoreVertical, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { Badge } from '~/shadcn/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/shadcn/tooltip'
import { cn } from '~/utils/cns'
import type { SysUserResType } from '../sys-user.type'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import { toTitleCase } from '~/utils/format'

export const columns: ColumnDef<SysUserResType>[] = [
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
        header: 'Mã người dùng',
        cell: ({ row }) => {
            const user = row.original

            return (
                <div className='flex items-center gap-2'>
                    <img
                        src={user.employeeInfo.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'}
                        alt={user.employeeInfo.empCode}
                        className='size-6 rounded-full object-contain border border-gray-200'
                        onError={(e) => {
                            e.currentTarget.src = 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
                        }}
                    />
                    <Link
                        to={`/hrm/employee-view/${user.employeeId}`}
                        className='text-left text-blue-600 hover:text-blue-800 hover:underline cursor-pointer font-medium uppercase'
                    >
                        {user.employeeInfo.empCode}
                    </Link>
                </div>
            )
        }
    },
    {
        accessorKey: 'fullName',
        header: 'Tên người dùng',
        cell: ({ row }) => (
            <div className='text-left'>{`${toTitleCase(row.original?.employeeInfo?.empFirstName)} ${toTitleCase(
                row.original?.employeeInfo?.empLastName
            )}`}</div>
        )
    },

    {
        id: 'group',
        header: 'Nhóm quyền',
        cell: ({ row, table }) => {
            const groupUsersInfor = row.original.groupUsersInfor || []
            const meta = table.options.meta as {
                onDeleteGroup?: (
                    employeeId: number,
                    group: { groupId: number; name: string; description?: string },
                    currentGroups: any[]
                ) => void
                onEditGroups?: (user: SysUserResType) => void
                onEditPermisstion?: (id: number) => void
            }

            return (
                <div className='flex flex-wrap items-center gap-1.5 max-w-[300px]'>
                    {groupUsersInfor.length > 0 ? (
                        groupUsersInfor.map((group) => (
                            <TooltipProvider key={group.groupId}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Badge
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                meta?.onEditPermisstion?.(group.groupId)
                                            }}
                                            variant='outline'
                                            className='gap-0.5 bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-0.5 text-xs font-normal whitespace-nowrap transition-colors border-none cursor-default'
                                        >
                                            {group.name}
                                            <button
                                                type='button'
                                                onClick={(e) => {
                                                    e.stopPropagation() // Prevent tooltip trigger if necessary, though tooltip is on badge
                                                    meta?.onDeleteGroup?.(
                                                        row.original.employeeInfo.employeeId,
                                                        group, // Pass full group object
                                                        groupUsersInfor
                                                    )
                                                }}
                                                className='ml-1 rounded-full p-0.5 hover:bg-blue-200 text-blue-500 hover:text-blue-700 focus:outline-none transition-colors'
                                            >
                                                <X className='h-3 w-3' />
                                            </button>
                                        </Badge>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{group.description || group.name}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        ))
                    ) : (
                        <span className='text-xs text-gray-500'>Chưa có nhóm</span>
                    )}
                    <CustomButton
                        size='sm'
                        mode='soft'
                        color={'warning'}
                        className='h-5 w-5 rounded-full ml-2'
                        onClick={() => meta?.onEditGroups?.(row.original)}
                        title='Thêm/Sửa nhóm quyền'
                    >
                        <Plus className='h-3 w-3' />
                    </CustomButton>
                </div>
            )
        }
    },

    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row.getValue('isActived')
            return (
                <div className={cn('font-medium flex items-center gap-2', isActived ? 'text-green-600' : 'text-gray-500')}>
                    {isActived ? (
                        <>
                            <Check className='size-3.5' />
                            Hoạt động
                        </>
                    ) : (
                        <>
                            <X className='size-3.5' />
                            Không hoạt động
                        </>
                    )}
                </div>
            )
        }
    },
    {
        id: 'actions',
        header: () => <div className='text-center'>Thao tác</div>,

        cell: ({ row, table }) => {
            const user = row.original
            const { canDelete, canEdit } = usePermission()
            const meta = table.options.meta as {
                onDelete?: (id: number, name: string, code: string) => void
                onChangePassword?: (id: number, name: string) => void
                onResetPassword?: (id: number, name: string) => void
                onEdit?: (id: number) => void
                onView?: (id: number) => void
            }

            const fullName = `${user.employeeInfo.empFirstName} ${user.employeeInfo.empLastName}`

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
                                        src={
                                            user.employeeInfo.empImage ||
                                            'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
                                        }
                                        alt={fullName}
                                        className='h-full w-full object-cover'
                                        onError={(e) => {
                                            e.currentTarget.src = 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
                                        }}
                                    />
                                </div>
                                <div className='flex flex-col min-w-0'>
                                    <span className='font-medium text-sm truncate'>{fullName}</span>
                                    <span className='text-xs text-muted-foreground truncate'>{user.employeeInfo.empCode}</span>
                                </div>
                            </div>
                            <Link to={`/hrm/employee-view/${user?.employeeId}`}>
                                <CustomDropdownMenuItem className='cursor-pointer'>
                                    <EyeIcon className='size-4 mr-2' />
                                    <LangText langKey='ERP_COMMON_VIEW_DETAIL' />
                                </CustomDropdownMenuItem>
                            </Link>
                            {canEdit && (
                                <div className=''>
                                    <CustomDropdownMenuItem onClick={() => meta?.onEditGroups?.(user)} className='cursor-pointer'>
                                        <FileLock className='size-4 mr-2' />
                                        Chỉnh sửa nhóm quyền
                                    </CustomDropdownMenuItem>
                                    <Link to={`/hrm/employee-edit/${user?.employeeId}`}>
                                        <CustomDropdownMenuItem className='cursor-pointer'>
                                            <Pencil className='size-4 mr-2' />
                                            Chỉnh sửa thông tin
                                        </CustomDropdownMenuItem>
                                    </Link>
                                    <CustomDropdownMenuItem
                                        onClick={() => meta?.onEdit?.(user.employeeId, fullName)}
                                        className='cursor-pointer'
                                    >
                                        <KeyRound className='size-4 mr-2' />
                                        Thay đổi mật khẩu
                                    </CustomDropdownMenuItem>
                                    <CustomDropdownMenuItem
                                        onClick={() => meta?.onResetPassword?.(user.employeeId, fullName)}
                                        className='cursor-pointer'
                                    >
                                        <RotateCcw className='size-4 mr-2' />
                                        Reset mật khẩu
                                    </CustomDropdownMenuItem>
                                </div>
                            )}

                            {user?.employeeInfo?.empCode !== 'erp.nimda' && canDelete && (
                                <>
                                    <CustomDropdownMenuSeparator />
                                    <CustomDropdownMenuItem
                                        onClick={() => meta?.onDelete?.(user.id, fullName, user.employeeInfo.empCode)}
                                        className='cursor-pointer'
                                    >
                                        <Trash2 className='size-4 mr-2 text-destructive' />
                                        <span className='text-destructive'>Xóa người dùng</span>
                                    </CustomDropdownMenuItem>
                                </>
                            )}
                        </CustomDropdownMenuContent>
                    </CustomDropdownMenu>
                </div>
            )
        }
    }
]
