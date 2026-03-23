import type { ColumnDef } from '@tanstack/react-table'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { ServicePricingResType } from '../cr-service-pricing.type'
import { formatDate } from '~/utils/format'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { CustomButton } from '~/components/customs/cus-button'
import { MoreVertical, Pencil, Power, PowerOff } from 'lucide-react'
import { usePermission } from '~/hooks/use-permissions'
import { Link } from 'react-router-dom'

export const createColumns = (): // onEdit: (bank: CustomerContractTypeResType) => void,
// onDelete: (bank: CustomerContractTypeResType) => void
ColumnDef<ServicePricingResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'spName',
        header: () => <LangText langKey='Tên bảng giá' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('spName') ? row.getValue('spName') : '--'}</div>
    },
    {
        accessorKey: 'spApplyDate',
        header: () => <LangText langKey='Ngày áp dụng' />,
        cell: ({ row }) => (
            <div className='text-left'>{row.getValue('spApplyDate') ? formatDate(row.getValue('spApplyDate')) : '--'}</div>
        )
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => <TableStatus isActive={row?.getValue('isActived')} />
    },
    {
        id: 'actions',
        cell: ({ row, table }) => {
            const customer = row.original
            const meta = table.options.meta as { onDelete?: (id: number, name: string, isActived: 1 | 0) => void }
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
                            <div className='flex items-center gap-3 p-2 border-b border-gray-100 dark:border-gray-800 mb-1 min-w-[200px]'>
                                <div className='flex flex-col min-w-0'>
                                    <span className='font-medium text-sm truncate'>{customer.spName}</span>
                                </div>
                            </div>

                            {canEdit && (
                                <CustomDropdownMenuItem asChild>
                                    <Link to={`/pricing/${customer.id}`} className='flex items-center gap-2 cursor-pointer'>
                                        <Pencil className='size-4' />
                                        <LangText langKey='ERP_COMMON_MODIFY' />
                                    </Link>
                                </CustomDropdownMenuItem>
                            )}
                            {canDelete && canEdit && <CustomDropdownMenuSeparator />}
                            {canDelete && (
                                <CustomDropdownMenuItem
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        meta?.onDelete?.(customer.id, `${customer.spName}`, customer.isActived == 1 ? 1 : 0)
                                    }}
                                >
                                    {customer.isActived === 0 ? (
                                        <div className='flex items-center gap-2 text-green-600'>
                                            <Power className='size-4 mr-2 text-green-600' />
                                            <LangText langKey='Kích hoạt lại' />
                                        </div>
                                    ) : (
                                        <div className='flex items-center gap-2 text-destructive'>
                                            <PowerOff className='size-4 mr-2 text-destructive' />
                                            <LangText langKey='ERP_COMMON_INACTIVE' />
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
    // {
    //     id: 'actions',
    //     cell: ({ row }) => {
    //         const item = row.original
    //         return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
    //     }
    // }
]
