import React, { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/shadcn/collapsible'
import { Button } from '~/shadcn/button'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { menuCatalogApi } from '../menu-catalog.api'
import { queryClient } from '~/config/query-client.config'
import { useMutation } from '@tanstack/react-query'
import type { MenuCatalogResType } from '../menu-catalog.type'
import { cn } from '~/utils/cns'
import MenuNameInput from './menu-name-input'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import MenuCatalogForm from './menu-form'

interface MenuItemProps {
    menu: MenuCatalogResType
    level: number
    parentPId: number
}

const MenuItem: React.FC<MenuItemProps> = ({ menu, level, parentPId }) => {
    const [isOpen, setIsOpen] = useState(true)
    const [openAdd, setOpenAdd] = useState(false)

    const hasChildren = menu.menuCatalogChildren && menu.menuCatalogChildren.length && menu.menuCatalogChildren.length > 0

    const handleShowFormAdd = (e: React.MouseEvent) => {
        e.stopPropagation()
        setOpenAdd(true)
        if (!isOpen) setIsOpen(true)
    }

    const createMutation = useMutation({
        mutationFn: menuCatalogApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menu-catalog'] })
            toastSuccess({ keyLang: 'Thêm mới thành công' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'Thêm mới thất bại' })
    })

    const handleAddNewMenu = (data: any) => {
        createMutation.mutate({
            ...data,
            menuPid: menu.id
        })
    }

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className={cn(
                'flex flex-col w-full',
                level === 0 && 'border-b border-dashed border-gray-200 py-2 px-4 last:border-0 last:mb-0 last:pb-0'
            )}
        >
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={'Thêm mới menu con'}
                descriptionKey={'Nhập thông tin menu con'}
            >
                <MenuCatalogForm parentId={menu.id} onSuccess={handleAddNewMenu} />
            </WrapDialogForm>

            {/* Item Row */}
            <div className='flex items-center gap-2 py-1 group hover:bg-gray-50 rounded px-2 -mx-2 transition-colors relative z-10'>
                {hasChildren ? (
                    <CollapsibleTrigger asChild>
                        <Button
                            variant='ghost'
                            size='icon'
                            className='h-5 w-5 p-0 hover:bg-gray-200 cursor-pointer text-gray-500'
                        >
                            {isOpen ? <ChevronDown className='h-4 w-4' /> : <ChevronRight className='h-4 w-4' />}
                        </Button>
                    </CollapsibleTrigger>
                ) : (
                    <span className='w-5' /> // Spacer
                )}

                {/* Menu Name */}

                <MenuNameInput onShowFormAdd={handleShowFormAdd} level={level} menu={menu} parentPId={parentPId} />
            </div>

            {/* Recursion & Form */}
            <CollapsibleContent>
                <div className='ml-[19px] pl-4 border-l border-gray-200 flex flex-col gap-1 mt-1'>
                    {menu.menuCatalogChildren?.map((child) => (
                        <MenuItem parentPId={menu?.id ?? 0} key={child.id} menu={child} level={level + 1} />
                    ))}
                </div>
            </CollapsibleContent>
        </Collapsible>
    )
}

export default MenuItem
