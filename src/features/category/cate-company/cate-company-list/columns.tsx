import type { ColumnDef } from '@tanstack/react-table'
import { Check, Pencil, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
// import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import type { CompanyResType } from '../company.type'
import { cn } from '~/utils/cns'
import LangText from '~/components/lang-text'
import { toTitleCase } from '~/utils/format'

export const columns: ColumnDef<CompanyResType>[] = [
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
        accessorKey: 'name',
        header: () => <LangText langKey='ERP_CPN_FORM_COMPANY_NAME' />,
        cell: ({ row }) => (
            <div className='text-left flex items-center gap-2'>
                <img
                    src={row?.original?.image || 'https://cdn-icons-png.flaticon.com/128/4091/4091542.png'}
                    alt='Company logo'
                    className='size-10 rounded-md object-contain border p-1'
                />
                <div className='flex flex-col'>
                    <div className='font-medium line-clamp-2 wrap-break-word uppercase' title={row.getValue('name')}>
                        {row.getValue('name')}
                    </div>
                    <div className='text-xs text-muted-foreground mt-0.5'>MST: {row.original.taxCode}</div>
                </div>
            </div>
        )
    },
    {
        accessorKey: 'ceo',
        header: 'CEO',
        cell: ({ row }) => <div className='text-left '>{row.original.ceo ? toTitleCase(row.original.ceo) : '--'}</div>
    },
    {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => <div className='text-left text-sm'>{row.getValue('email') ? row.getValue('email') : '--'}</div>
    },
    {
        accessorKey: 'tel',
        header: () => <LangText langKey='ERP_HR_TB_PHONE' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('tel') ? row.getValue('tel') : '--'}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row.getValue('isActived') as boolean
            return (
                <div className={cn('font-medium flex items-center gap-2', isActived ? 'text-green-600' : 'text-gray-500')}>
                    {isActived ? (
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
            const item = row.original
            const meta = table.options.meta as { onDelete?: (id: number) => void }

            return (
                <div className='flex gap-2 items-center'>
                    <Link to={`/defines/company-edit/${item.id}`}>
                        <CustomButton mode='text' size='sm' color={'warning'} title='Chỉnh sửa'>
                            <Pencil className='size-3.5' />
                            <LangText langKey='ERP_COMMON_EDIT' />
                        </CustomButton>
                    </Link>
                    <div className='w-px h-4 bg-gray-300'></div>
                    <CustomButton
                        mode='text'
                        size='sm'
                        color={'error'}
                        onClick={(e) => {
                            e.stopPropagation()
                            meta?.onDelete?.(item.id)
                        }}
                        title='Xóa'
                    >
                        <Trash2 className='size-3.5' />
                        <LangText langKey='ERP_COMMON_DELETE' />
                    </CustomButton>
                </div>
            )
        }
    }
]
