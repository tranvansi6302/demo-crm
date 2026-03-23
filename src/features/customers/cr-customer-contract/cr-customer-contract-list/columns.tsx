import type { ColumnDef } from '@tanstack/react-table'
import { Check, ChevronDown, ChevronRight, Download, MoreVertical, Pencil, Power, PowerOff, X, Eye } from 'lucide-react'
import { Link as LinkRoute } from 'react-router-dom'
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
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import type { CustomerContractGroupType } from '.'

export const columns: ColumnDef<CustomerContractGroupType>[] = [
    {
        id: 'expander',
        header: () => null,
        cell: ({ row }) => {
            const hasChildren = row.original.children && row.original.children.length > 0
            return (
                <div className='flex justify-center'>
                    {hasChildren && (
                        <button
                            className='p-1 hover:bg-gray-100 rounded-full transition-colors'
                            onClick={row.getToggleExpandedHandler()}
                        >
                            {row.getIsExpanded() ? (
                                <ChevronDown className='size-5 text-primary' />
                            ) : (
                                <ChevronRight className='size-5 text-gray-400' />
                            )}
                        </button>
                    )}
                </div>
            )
        },
        size: 40
    },
    {
        accessorKey: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'contractNumber',
        header: () => <LangText langKey='Số hợp đồng' />,
        cell: ({ row }) => (
            <div className='text-left'>{row.getValue('contractNumber') ? row.getValue('contractNumber') : '--'}</div>
        )
    },
    {
        accessorKey: 'title',
        header: () => <LangText langKey='Tên hợp đồng' />,
        cell: ({ row }) => {
            return <p className='text-left whitespace-normal'>{row.original?.title}</p>
        },
        size: 30
    },

    {
        accessorKey: 'supplier',
        header: () => <LangText langKey='Nhà cung cấp' />,
        cell: ({ row }) => {
            return (
                <p className='text-left whitespace-normal'>
                    {row.original?.supplierCatalog?.name ? row.original?.supplierCatalog?.name : '--'}
                </p>
            )
        },
        size: 30
    },

    // {
    //     accessorKey: 'contractsTypeId',
    //     header: () => <LangText langKey='Loại hợp đồng' />,
    //     cell: ({ row }) => <div className='text-left'>{row.original?.contractsType?.name ?? '--'}</div>
    // },
    {
        accessorKey: 'startDate',
        header: () => <LangText langKey='Ngày ký' />,
        cell: ({ row }) => <div className='text-left'>{formatDate(row.getValue('startDate')) ?? '--'}</div>
    },
    {
        accessorKey: 'endDate',
        header: () => <LangText langKey='Hạn thanh toán' />,
        cell: ({ row }) => <div className='text-left'>{formatDate(row.getValue('endDate')) ?? '--'}</div>
    },

    {
        accessorKey: 'attachmentUrl',
        header: () => <LangText langKey='Đính kèm' />,
        cell: ({ row }) => (
            <div className='text-left'>
                {row?.original?.attachmentUrl ? (
                    <a
                        href={row?.original?.attachmentUrl}
                        target='_blank'
                        className='text-blue-600 text-[12px] flex items-center gap-1 hover:underline'
                    >
                        Tải xuống <Download size={12} />
                    </a>
                ) : (
                    '--'
                )}
            </div>
        )
    },

    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row.getValue('isActived')
            return (
                <div className={cn('font-medium flex items-center gap-2', isActived === 1 ? 'text-green-600' : 'text-gray-500')}>
                    {isActived === 1 ? (
                        <>
                            <Check className='size-3.5' />
                            <LangText langKey='ERP_COMMON_ACTIVE' />
                        </>
                    ) : (
                        <>
                            <X className='size-3.5' />
                            <LangText langKey='ERP_COMMON_INACTIVE' />
                        </>
                    )}
                </div>
            )
        }
    },
    {
        id: 'actions',
        cell: ({ row, table }) => {
            const customer = row.original
            const meta = table.options.meta as { onDelete?: (id: number, name: string, isActived: 1 | 2) => void }
            const { canDelete, canEdit } = usePermission()

            if (!canDelete && !canEdit) {
                return <div className='flex justify-center h-8'></div>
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
                            <div className='flex items-center gap-3 p-2 border-b border-gray-100 dark:border-gray-800 mb-1 min-w-[200px] max-w-[200px]'>
                                <div className='flex flex-col min-w-0'>
                                    <span className='font-medium text-sm truncate'>{customer.title}</span>
                                    <span className='text-xs text-muted-foreground truncate'>{customer.contractNumber}</span>
                                </div>
                            </div>
                            <CustomDropdownMenuItem asChild>
                                <LinkRoute
                                    to={`/crm/contract/detail/${customer.id}`}
                                    className='flex items-center gap-2 cursor-pointer'
                                >
                                    <Eye className='size-4' />
                                    <LangText langKey='Xem chi tiết' />
                                </LinkRoute>
                            </CustomDropdownMenuItem>
                            {canEdit && (
                                <CustomDropdownMenuItem asChild>
                                    <LinkRoute
                                        to={`/crm/contract/${customer.id}`}
                                        className='flex items-center gap-2 cursor-pointer'
                                    >
                                        <Pencil className='size-4' />
                                        <LangText langKey='ERP_COMMON_MODIFY' />
                                    </LinkRoute>
                                </CustomDropdownMenuItem>
                            )}
                            {canDelete && canEdit && <CustomDropdownMenuSeparator />}
                            {canDelete && (
                                <CustomDropdownMenuItem
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        meta?.onDelete?.(customer.id, `${customer.title}`, customer.isActived == 1 ? 1 : 2)
                                    }}
                                >
                                    {customer.isActived === 2 ? (
                                        <div className='flex items-center gap-2 text-green-600'>
                                            <Power className='size-4 mr-2 text-green-600' />
                                            <LangText langKey='Kích hoạt lại' />
                                        </div>
                                    ) : (
                                        <div className='flex items-center gap-2 text-destructive'>
                                            <PowerOff className='size-4 mr-2 text-destructive' />
                                            <LangText langKey='Ngừng hoạt động' />
                                        </div>
                                    )}
                                </CustomDropdownMenuItem>
                            )}
                        </CustomDropdownMenuContent>
                    </CustomDropdownMenu>
                </div>
            )
        }
    }
]
