import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2, Shield } from 'lucide-react'
import { CustomButton } from '~/components/customs/cus-button'
import LangText from '~/components/lang-text'
import TableStatus from '~/components/table-status'
import { usePermission } from '~/hooks/use-permissions'
import { cn } from '~/utils/cns'

// Define the type based on the mock data
export type PermissionGroupType = {
    id: number
    groupName: string
    groupDescription: string
    groupDefault: boolean
    companyId: number
    companyName: string
    companyLogo: string
    isActived: boolean
    totalMenus: number
    totalPermissions: number
    createdAt: string
    updatedAt: string
}

export const columns: ColumnDef<PermissionGroupType>[] = [
    {
        accessorKey: '#',
        header: 'STT',
        cell: ({ row }) => {
            return <span className='text-gray-400'>{row.index + 1}</span>
        }
    },
    {
        accessorKey: 'groupName',
        header: 'Tên nhóm quyền',
        cell: ({ row }) => {
            const isDefault = row.original.groupDefault
            return (
                <div className='flex items-center gap-2'>
                    <div className=''>
                        <Shield className='w-3 h-3 text-primary' />
                    </div>
                    <div className='flex flex-col'>
                        <span className='font-medium flex items-center gap-2'>
                            {row.getValue('groupName')}
                            {isDefault && (
                                <span className='text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full leading-none'>
                                    Mặc định
                                </span>
                            )}
                        </span>
                    </div>
                </div>
            )
        }
    },
    {
        accessorKey: 'groupDescription',
        header: 'Mô tả',
        cell: ({ row }) => (
            <div className='whitespace-wrap!  text-muted-foreground' title={row.getValue('groupDescription')}>
                {row.getValue('groupDescription')}
            </div>
        )
    },
    // {
    //     accessorKey: 'companyName',
    //     header: 'Công ty',
    //     cell: ({ row }) => (
    //         <div className='flex items-center gap-2'>
    //             <img
    //                 src={row.original.companyLogo}
    //                 alt={row.original.companyName}
    //                 className='w-6 h-6 rounded object-cover border'
    //             />
    //             <span className='truncate max-w-[200px]' title={row.original.companyName}>
    //                 {row.original.companyName}
    //             </span>
    //         </div>
    //     )
    // },
    {
        accessorKey: 'stats',
        header: 'Áp dụng',
        cell: ({ row }) => (
            <div className='flex gap-2 text-xs'>
                <span className='px-2 py-1 bg-blue-50 text-blue-700 rounded-md font-medium'>{row.original.totalMenus} mục</span>
            </div>
        )
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActive = row?.original?.isActived
            return <TableStatus isActive={isActive} />
        }
    },
    {
        id: 'actions',

        cell: ({ row, table }) => {
            const meta = table.options.meta as any
            const { canDelete, canEdit } = usePermission()
            if (!canDelete && !canEdit) {
                return <div className='flex justify-center h-8'></div>
            }
            return (
                <div className='flex gap-2 items-center'>
                    {canEdit && (
                        <CustomButton
                            mode='text'
                            size='sm'
                            onClick={() => meta?.onEdit(row?.original?.id)}
                            color={'warning'}
                            title='Chỉnh sửa'
                        >
                            <Pencil className='size-3.5' />
                            Sửa
                        </CustomButton>
                    )}
                    {canDelete && canEdit && <div className='w-px h-4 bg-gray-300'></div>}
                    {canDelete && (
                        <>
                            <CustomButton
                                mode='text'
                                size='sm'
                                color={'error'}
                                onClick={() => meta?.onDelete(row?.original?.id)}
                                title='Xóa'
                            >
                                <Trash2 className='size-3.5' />
                                Xóa
                            </CustomButton>
                        </>
                    )}
                </div>
            )
        }
    }
]
