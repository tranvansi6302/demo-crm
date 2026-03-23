import type { ColumnDef } from '@tanstack/react-table'
import TableStatus from '~/components/table-status'
import type { SupplierResType } from '../supplier.type'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { CustomButton } from '~/components/customs/cus-button'
import { CheckCircle, Clock, FilePenLine, MoreVertical } from 'lucide-react'

export const createColumns = (
    onEdit: (id: number) => void,
    onUpdateStatus: ({ id, isActived }: { id: number; isActived: boolean }) => void
): ColumnDef<SupplierResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-center font-medium text-muted-foreground'>{row.index + 1}</div>,
        size: 60
    },
    {
        accessorKey: 'code',
        header: 'Mã NCC',
        cell: ({ row }) => <div className='font-medium'>{row.original?.supplierCode ? row.original?.supplierCode : '--'}</div>,
        size: 160
    },
    {
        accessorKey: 'supShortName',
        header: 'Viết tắt',
        cell: ({ row }) => <div className='font-medium'>{row.original.supShortName ? row.original.supShortName : '--'}</div>,
        size: 160
    },
    {
        accessorKey: 'name',
        header: 'Nhà cung cấp',
        cell: ({ row }) => <div className='font-medium line-clamp-2 max-w-[280px]'>{row.original.name}</div>
    },
    {
        accessorKey: 'address',
        header: 'Địa chỉ',
        cell: ({ row }) => <div className='font-medium'>{row.original.address}</div>,
        size: 160
    },

    {
        accessorKey: 'tax',
        header: 'Mã số thuế',
        cell: ({ row }) => <div className='font-medium'>{row.original.tax}</div>,
        size: 160
    },

    {
        accessorKey: 'bankAccount',
        header: 'Số tài khoản',
        cell: ({ row }) => <div className='text-sm'>{row.original.bankAccount ? row.original.bankAccount : '--'}</div>,

        size: 180
    },

    // {
    //     accessorKey: 'bank',
    //     header: 'Ngân hàng',
    //     cell: ({ row }) => <div className='text-sm'>{row.original.bankName ? row.original.bankName : '--'}</div>,

    //     size: 220
    // },

    {
        accessorKey: 'tel',
        header: 'Số điện thoại',
        cell: ({ row }) =>
            row.original.tel ? (
                <div className='text-sm'>{row.original.tel}</div>
            ) : (
                <span className='text-muted-foreground'>--</span>
            ),
        size: 150
    },

    {
        id: 'status',
        header: 'Trạng thái',
        cell: ({ row }) => <TableStatus isActive={row.original.isActived} />,
        size: 120
    },

    {
        id: 'actions',
        header: () => <span className='sr-only'>Hành động</span>,
        cell: ({ row }) => {
            const supplier = row.original
            return (
                <div className='flex justify-end'>
                    <div className='flex justify-center'>
                        <CustomDropdownMenu>
                            <CustomDropdownMenuTrigger asChild>
                                <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                    <MoreVertical className='size-4' />
                                </CustomButton>
                            </CustomDropdownMenuTrigger>
                            <CustomDropdownMenuContent align='end' className='rounded border-blue-400'>
                                <CustomDropdownMenuItem asChild>
                                    <div
                                        className='flex items-center gap-2 cursor-pointer text-blue-600'
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            onEdit(supplier?.id)
                                        }}
                                    >
                                        <FilePenLine className='size-4 text-blue-600' />
                                        <span className='text-blue-600'>Chỉnh sửa</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                {row.original.isActived === 0 && (
                                    <CustomDropdownMenuItem
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            onUpdateStatus({
                                                id: row.original.id,
                                                isActived: true
                                            })
                                        }}
                                    >
                                        <div className='flex items-center gap-2 text-green-600'>
                                            <CheckCircle className='size-4 text-green-600' />
                                            Hoạt động
                                        </div>
                                    </CustomDropdownMenuItem>
                                )}

                                {row.original.isActived === 1 && (
                                    <CustomDropdownMenuItem
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            onUpdateStatus({
                                                id: row.original.id,
                                                isActived: false
                                            })
                                        }}
                                    >
                                        <div className='flex items-center gap-2 text-orange-600'>
                                            <Clock className='size-4 text-orange-600' />
                                            Ngừng hoạt động
                                        </div>
                                    </CustomDropdownMenuItem>
                                )}
                            </CustomDropdownMenuContent>
                        </CustomDropdownMenu>
                    </div>
                </div>
            )
        },
        size: 100
    }
]
