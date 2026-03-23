import MenuList from './menu-list'
import { Main } from '~/layouts/main'
import { Breadcrumb } from '~/components/bread-crumb'
import { useTrans } from '~/hooks/use-trans'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { menuCatalogApi } from '../menu-catalog.api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { useState } from 'react'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { Plus, Check, ChevronDown } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '~/shadcn/button'
import MenuCatalogForm from './menu-form'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { CustomButton } from '~/components/customs/cus-button'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function MenuCatalogList() {
    const t = useTrans()

    const [openAdd, setOpenAdd] = useState(false)
    const [searchParams] = useSearchParams()
    const keywordParam = searchParams.get('keyword') || ''

    const [statusFilter, setStatusFilter] = useState<string>('all')

    const { data: items } = useQuery({
        queryKey: ['menu-catalog', keywordParam, statusFilter],
        queryFn: () =>
            menuCatalogApi.getAll({
                isActived: statusFilter === 'all' ? undefined : statusFilter === 'true',
                search: keywordParam
            })
    })

    const createMutation = useMutation({
        mutationFn: menuCatalogApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menu-catalog'] })
            toastSuccess({ keyLang: 'Thêm menu thành công' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'Thêm menu thất bại' })
    })

    const handleAdd = (data: any) =>
        createMutation.mutate({
            ...data,
            menuPid: 0
        })

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value)
    }

    const getStatusLabel = (value: string) => {
        switch (value) {
            case 'true':
                return 'Đang hoạt động'
            case 'false':
                return 'Ngừng hoạt động'
            default:
                return 'Tất cả trạng thái'
        }
    }

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm open={openAdd} setOpen={setOpenAdd} titleKey={'Thêm mới menu'} descriptionKey={'Nhập thông tin menu'}>
                <MenuCatalogForm parentId={0} onSuccess={handleAdd} />
            </WrapDialogForm>

            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className=''>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), 'Khai báo', 'Menu Catalog']} />

                        <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                    </div>
                    <div className='flex gap-2 p-3 bg-white mt-2'>
                        <div className='w-[200px]'>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className='flex items-center justify-between w-full px-3 h-8 bg-white border border-input rounded text-sm hover:bg-accent hover:text-accent-foreground'>
                                        <span className='truncate'>{getStatusLabel(statusFilter)}</span>
                                        <ChevronDown className='h-4 w-4 opacity-50 shrink-0 ml-2' />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className='w-[200px]'>
                                    <DropdownMenuItem onClick={() => handleStatusFilterChange('all')}>
                                        Tất cả trạng thái
                                        {statusFilter === 'all' && <Check className='ml-auto h-4 w-4' />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusFilterChange('true')}>
                                        Đang hoạt động
                                        {statusFilter === 'true' && <Check className='ml-auto h-4 w-4' />}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusFilterChange('false')}>
                                        Ngừng hoạt động
                                        {statusFilter === 'false' && <Check className='ml-auto h-4 w-4' />}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    <MenuList menus={items ?? []} />
                </div>
            </Main>
        </div>
    )
}
