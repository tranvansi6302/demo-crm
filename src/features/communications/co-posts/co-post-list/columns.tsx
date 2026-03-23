import type { ColumnDef } from '@tanstack/react-table'
import { FileEdit, MoreVertical, Pencil, Send, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomAvatar, CustomAvatarFallback } from '~/components/customs/cus-avatar'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { cn } from '~/utils/cns'
import { formatDate } from '~/utils/format'
import type { PostCatalogResType } from '../co-post.type'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'

export const columns: ColumnDef<PostCatalogResType>[] = [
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
        accessorKey: '#',
        header: 'STT',
        cell: ({ row }) => <div className='font-medium'>{row.index + 1}</div>
    },
    {
        accessorKey: 'postTitle',
        header: 'Tiêu đề',
        cell: ({ row }) => <div className='font-medium'>{row.getValue('postTitle')}</div>
    },
    {
        accessorKey: 'postCatalogTopic.topicName',
        header: 'Chủ đề',
        cell: ({ row }) => {
            const topic = row.original
            return <div>{topic?.topicCatalog?.tpName || 'Chưa phân loại'}</div>
        }
    },
    {
        accessorKey: 'employee',
        header: 'Người tạo',
        cell: ({ row }) => {
            const employee = row.original.employeeInfo
            return (
                <div className='flex items-center gap-2'>
                    <CustomAvatar className='h-6 w-6'>
                        <CustomAvatarFallback>{'S'}</CustomAvatarFallback>
                    </CustomAvatar>
                    <span>
                        {employee?.empFirstName} {employee?.empLastName}
                    </span>
                </div>
            )
        }
    },
    {
        accessorKey: 'postCreatedDate',
        header: 'Ngày tạo',
        cell: ({ row }) => {
            const timestamp = row.getValue('postCreatedDate') as number
            return <div>{formatDate(timestamp)}</div>
        }
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row.getValue('isActived')
            const statusConfig = {
                0: { label: 'Bản nháp', className: 'text-gray-500' },
                1: { label: 'Đã xuất bản', className: 'text-green-600' },
                2: { label: 'Đã xóa', className: 'text-red-600' }
            }
            const config = statusConfig[isActived as keyof typeof statusConfig]
            return <div className={cn('font-medium', config?.className)}>{config?.label}</div>
        }
    },
    {
        id: 'actions',

        cell: ({ row, table }) => {
            const post = row.original
            const { canDelete, canEdit } = usePermission()
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const meta = table.options.meta as {
                onAction?: (id: number, title: string, type: 'delete' | 'publish' | 'draft' | 'republish') => void
            }

            if (!canDelete && !canEdit) {
                return <div className='flex justify-center h-8'></div>
            }

            // Priority check: if deleted (isActived = 2)
            if (post.isActived === 2) {
                return (
                    <div className='flex justify-center'>
                        <CustomDropdownMenu>
                            <CustomDropdownMenuTrigger asChild>
                                <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                    <MoreVertical className='size-4' />
                                </CustomButton>
                            </CustomDropdownMenuTrigger>
                            <CustomDropdownMenuContent align='end'>
                                {canEdit && (
                                    <CustomDropdownMenuItem asChild>
                                        <Link
                                            to={`/communications-internal/edit/${post.id}`}
                                            className='flex items-center gap-2 cursor-pointer'
                                        >
                                            <Pencil className='size-4' />
                                            <LangText langKey='ERP_COMMON_MODIFY' />
                                        </Link>
                                    </CustomDropdownMenuItem>
                                )}
                                {canEdit && (
                                    <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'publish')}>
                                        <Send className='size-4 mr-2 text-green-600' />
                                        <span className='text-green-600'>Xuất bản</span>
                                    </CustomDropdownMenuItem>
                                )}
                                <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'draft')}>
                                    <FileEdit className='size-4 mr-2 text-gray-600' />
                                    <span className='text-gray-600'>Chuyển thành bản nháp</span>
                                </CustomDropdownMenuItem>
                            </CustomDropdownMenuContent>
                        </CustomDropdownMenu>
                    </div>
                )
            }

            // If published (isActived = 1)
            if (post.isActived === 1) {
                return (
                    <div className='flex justify-center'>
                        <CustomDropdownMenu>
                            <CustomDropdownMenuTrigger asChild>
                                <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                    <MoreVertical className='size-4' />
                                </CustomButton>
                            </CustomDropdownMenuTrigger>
                            <CustomDropdownMenuContent align='end'>
                                {canEdit && (
                                    <CustomDropdownMenuItem asChild>
                                        <Link
                                            to={`/communications-internal/edit/${post.id}`}
                                            className='flex items-center gap-2 cursor-pointer'
                                        >
                                            <Pencil className='size-4' />
                                            <LangText langKey='ERP_COMMON_MODIFY' />
                                        </Link>
                                    </CustomDropdownMenuItem>
                                )}
                                {canEdit && (
                                    <CustomDropdownMenuItem
                                        onClick={() => meta?.onAction?.(post.id, post.postTitle, 'republish')}
                                    >
                                        <Send className='size-4 mr-2 text-blue-600' />
                                        <span className='text-blue-600'>Tái xuất bản</span>
                                    </CustomDropdownMenuItem>
                                )}
                                {canEdit && (
                                    <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'draft')}>
                                        <FileEdit className='size-4 mr-2 text-gray-600' />
                                        <span className='text-gray-600'>Chuyển thành bản nháp</span>
                                    </CustomDropdownMenuItem>
                                )}
                                <CustomDropdownMenuSeparator />
                                {canDelete && (
                                    <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'delete')}>
                                        <div className='flex items-center gap-2 text-destructive'>
                                            <Trash2 className='size-4 mr-2 text-destructive' />
                                            Chuyển vào thùng rác
                                        </div>
                                    </CustomDropdownMenuItem>
                                )}
                            </CustomDropdownMenuContent>
                        </CustomDropdownMenu>
                    </div>
                )
            }

            // If draft (isActived = 0)
            return (
                <div className='flex justify-center'>
                    <CustomDropdownMenu>
                        <CustomDropdownMenuTrigger asChild>
                            <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                <MoreVertical className='size-4' />
                            </CustomButton>
                        </CustomDropdownMenuTrigger>
                        <CustomDropdownMenuContent align='end'>
                            {canEdit && (
                                <CustomDropdownMenuItem asChild>
                                    <Link
                                        to={`/communications-internal/edit/${post.id}`}
                                        className='flex items-center gap-2 cursor-pointer'
                                    >
                                        <Pencil className='size-4' />
                                        <LangText langKey='ERP_COMMON_MODIFY' />
                                    </Link>
                                </CustomDropdownMenuItem>
                            )}
                            <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'publish')}>
                                <Send className='size-4 mr-2 text-blue-600' />
                                <span className='text-blue-600'>Xuất bản</span>
                            </CustomDropdownMenuItem>
                            <CustomDropdownMenuSeparator />
                            <CustomDropdownMenuItem onClick={() => meta?.onAction?.(post.id, post.postTitle, 'delete')}>
                                <div className='flex items-center gap-2 text-destructive'>
                                    <Trash2 className='size-4 mr-2 text-destructive' />
                                    Chuyển vào thùng rác
                                </div>
                            </CustomDropdownMenuItem>
                        </CustomDropdownMenuContent>
                    </CustomDropdownMenu>
                </div>
            )
        }
    }
]
