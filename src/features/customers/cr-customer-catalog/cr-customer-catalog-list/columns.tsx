import type { ColumnDef } from '@tanstack/react-table'
import { Check, MoreVertical, Pencil, Power, PowerOff, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { cn } from '~/utils/cns'
import type { CustomerCatalogResType } from '../cr-customer-catalog.type'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'

export const columns: ColumnDef<CustomerCatalogResType>[] = [
    {
        accessorKey: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'fullName',
        header: () => <LangText langKey='ERP_CR_CUS_TB_FULLNAME' />,
        cell: ({ row }) => {
            const customer = row.original
            return (
                <p className='text-left text-blue-600 '>
                    {customer.firstName} {customer?.lastName}
                </p>
            )
        }
    },
    {
        accessorKey: 'contactPerson',
        header: () => <LangText langKey='Người liên hệ' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('contactPerson') ? row.getValue('contactPerson') : '--'}</div>
    },
    {
        accessorKey: 'telContact',
        header: () => <LangText langKey='ERP_CR_CUS_TB_PHONE' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('telContact') ? row.getValue('telContact') : '--'}</div>
    },
    {
        accessorKey: 'Email',
        header: () => <LangText langKey='Email' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('email') ? row.getValue('email') : '--'}</div>
    },
    // {
    //     accessorKey: 'gender',
    //     header: () => <LangText langKey='ERP_CR_CUS_TB_GENDER' />,
    //     cell: ({ row }) => <div className='text-left'>{row.getValue('gender') === 0 ? 'Nam' : 'Nữ'}</div>
    // },
    {
        accessorKey: 'typeName',
        header: () => <LangText langKey='Loại khách hàng' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('typeName') ?? '--'}</div>
    },

    // {
    //     accessorKey: 'sourceName',
    //     header: () => <LangText langKey='ERP_CR_CUS_TB_SOURCE' />,
    //     cell: ({ row }) => <div className='text-left'>{row.getValue('sourceName') ?? '--'}</div>
    // },
    // {
    //     accessorKey: 'fieldName',
    //     header: () => <LangText langKey='ERP_CR_CUS_TB_FIELD' />,
    //     cell: ({ row }) => <div className='text-left'>{row.getValue('fieldName') ?? '--'}</div>
    // },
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
                            <div className='flex items-center gap-3 p-2 border-b border-gray-100 dark:border-gray-800 mb-1 min-w-[200px]'>
                                <div className='flex flex-col min-w-0'>
                                    <span className='font-medium text-sm truncate'>
                                        {customer.firstName + ' ' + customer.lastName}
                                    </span>
                                    <span className='text-xs text-muted-foreground truncate'>
                                        {/* {customer.birthday ? formatMonthDropdown(customer.birthday) : '--'} */}
                                    </span>
                                </div>
                            </div>
                            {/* <CustomDropdownMenuItem asChild>
                                <Link to={`/hrm/customer-view/${customer.id}`} className='flex items-center gap-2 cursor-pointer'>
                                    <EyeIcon className='size-4' />
                                    Xem chi tiết
                                </Link>
                            </CustomDropdownMenuItem> */}
                            {canEdit && (
                                <CustomDropdownMenuItem asChild>
                                    <Link
                                        to={`/crm/customer-catalog/${customer.id}`}
                                        className='flex items-center gap-2 cursor-pointer'
                                    >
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
                                        meta?.onDelete?.(
                                            customer.id,
                                            `${customer.firstName} ${customer.lastName}`,
                                            customer.isActived == 1 ? 1 : 2
                                        )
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
]
