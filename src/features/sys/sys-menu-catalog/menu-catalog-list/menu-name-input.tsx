import { PenLine, Plus, Check, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '~/shadcn/tooltip'
import { cn } from '~/utils/cns'
import { useMutation } from '@tanstack/react-query'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { menuCatalogApi } from '../menu-catalog.api'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import MenuCatalogForm from './menu-form'
import type { MenuCatalogResType } from '../menu-catalog.type'
import { Input } from '~/shadcn/input'
import { useForm } from 'react-hook-form'
import { CustomSwitch } from '~/components/customs/cus-switch'

function MenuNameInput({
    level,
    menu,
    parentPId,
    onShowFormAdd
}: {
    level: number
    menu: MenuCatalogResType
    parentPId: number
    onShowFormAdd: (e: React.MouseEvent) => void
}) {
    const [openEdit, setOpenEdit] = useState(false)
    const [order, setOrder] = useState(menu.menuOrder)

    const { control, setValue } = useForm({
        mode: 'onChange',
        defaultValues: {
            isActived: menu.isActived
        }
    })

    useEffect(() => {
        setOrder(menu.menuOrder)
        setValue('isActived', menu.isActived)
    }, [menu.menuOrder, menu.isActived, setValue])

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => menuCatalogApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menu-catalog'] })
            toastSuccess({ keyLang: 'Cập nhật thành công' })
            setOpenEdit(false)
        },
        onError: () => toastError({ keyLang: 'Cập nhật thất bại' })
    })

    const handleUpdate = (data: any) => {
        updateMutation.mutate({
            id: menu.id,
            data: data
        })
    }

    const handleEditClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        setOpenEdit(true)
    }

    const handleOrderKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()

            // Construct the update payload with existing menu data and new order
            const updateData = {
                menuPid: menu.menuPid,
                menuName: menu.menuName,
                menuNameEn: menu.menuNameEn,
                menuLink: menu.menuLink,
                isActived: menu.isActived,
                menuOrder: Number(order)
            }

            updateMutation.mutate({
                id: menu.id,
                data: updateData
            })
        }
    }

    const handleOrderClick = (e: React.MouseEvent) => {
        e.stopPropagation()
    }

    const handleSwitchChange = (checked: boolean) => {
        const updateData = {
            menuPid: menu.menuPid,
            menuName: menu.menuName,
            menuNameEn: menu.menuNameEn,
            menuLink: menu.menuLink,
            isActived: checked,
            menuOrder: Number(order)
        }

        updateMutation.mutate({
            id: menu.id,
            data: updateData
        })
    }

    return (
        <div className='flex items-center'>
            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={'Cập nhật menu'}
                descriptionKey={'Cập nhật thông tin menu'}
            >
                <MenuCatalogForm editId={menu.id} parentId={parentPId} onSuccess={handleUpdate} />
            </WrapDialogForm>

            <div className='flex items-center w-full'>
                <div className='flex items-center gap-3'>
                    <div className={cn('flex items-center gap-2 truncate', 'cursor-pointer')}>
                        {/* Status Icon moved here */}
                        {menu.isActived ? (
                            <Check size={16} className='text-green-600 shrink-0' />
                        ) : (
                            <X size={16} className='text-gray-400 shrink-0' />
                        )}

                        <span
                            onClick={() => setOpenEdit(true)}
                            className={cn(
                                'truncate hover:underline hover:text-primary',
                                level === 0 ? 'text-[14.5px] font-semibold text-gray-800' : 'text-sm text-gray-700'
                            )}
                        >
                            {menu.menuName || '--'}{' '}
                            <span className='text-xs text-gray-400 font-normal ml-1'>(ID: {menu.id})</span>
                        </span>
                    </div>

                    <div className='flex items-center gap-2' onClick={handleOrderClick}>
                        <Input
                            className='h-6 w-16 px-1 text-center rounded'
                            value={order}
                            type='number'
                            placeholder='Sắp xếp'
                            onChange={(e) => setOrder(Number(e.target.value))}
                            onKeyDown={handleOrderKeyDown}
                        />
                    </div>

                    {/* Actions */}
                    <div className='flex items-center space-x-2 gap-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ml-[20px]'>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Plus
                                    size={16}
                                    className='text-blue-400 hover:text-blue-700 cursor-pointer'
                                    onClick={onShowFormAdd}
                                />
                            </TooltipTrigger>
                            <TooltipContent>Thêm menu con</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <PenLine
                                    onClick={handleEditClick}
                                    size={16}
                                    className='text-orange-400 hover:text-orange-700 cursor-pointer'
                                />
                            </TooltipTrigger>
                            <TooltipContent>Cập nhật menu</TooltipContent>
                        </Tooltip>

                        {/* Switch replaces Delete */}
                        <div onClick={(e) => e.stopPropagation()}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <CustomSwitch
                                        control={control}
                                        name='isActived'
                                        onCheckedChange={handleSwitchChange}
                                        className='mb-0'
                                    />
                                </TooltipTrigger>
                                <TooltipContent>{menu.isActived ? 'Ngừng kích hoạt' : 'Kích hoạt'}</TooltipContent>
                            </Tooltip>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MenuNameInput
