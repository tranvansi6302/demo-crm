import type { ColumnDef } from '@tanstack/react-table'
import ActionButtons from '~/components/table-action-button'
import StatusBadge from '~/components/table-status'
import type { GeneralDepartmentResType } from '../cate-general-department.type'
import LangText from '~/components/lang-text'

import { Plus } from 'lucide-react'
import { CustomButton } from '~/components/customs/cus-button'

export const createColumns = (
    onEdit: (item: GeneralDepartmentResType) => void,
    onDelete: (item: GeneralDepartmentResType) => void,
    onAddSub: (item: GeneralDepartmentResType) => void,
    canAdd: boolean
): ColumnDef<GeneralDepartmentResType>[] => [
    {
        id: '#',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'departmentCode',
        header: () => <LangText langKey='ERP_DEPARTMENT_CODE_LABEL' />,
        cell: ({ row }) => {
            const level = (row.original as any).level || 0
            return (
                <div className='text-left' style={{ paddingLeft: `${level * 1.5}rem` }}>
                    {level > 0 && <span className="mr-1 text-gray-400">↳</span>}
                    {row.getValue('departmentCode')}
                </div>
            )
        }
    },
    {
        accessorKey: 'departmentName',
        header: () => <LangText langKey='ERP_DEPARTMENT_NAME_LABEL' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('departmentName')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => {
            const isActived = row?.original?.isActived
            return <StatusBadge isActive={isActived} />
        }
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return (
                <div className='flex gap-2 items-center justify-end'>
                    {canAdd && (
                        <>
                            <CustomButton
                                mode='text'
                                size='sm'
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onAddSub(item)
                                }}
                                className='!bg-transparent text-blue-500 hover:!bg-blue-500/20 !shadow-none font-medium'
                            >
                                <Plus className='size-3.5 mr-1' />
                                <span>Thêm mới</span>
                            </CustomButton>
                            <div className='w-px h-4 bg-gray-300'></div>
                        </>
                    )}
                    <ActionButtons item={item} onEdit={onEdit} onDelete={onDelete} />
                </div>
            )
        }
    }
]
