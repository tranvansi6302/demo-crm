import ServiceList from './service-list'
import { Main } from '~/layouts/main'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { Breadcrumb } from '~/components/bread-crumb'
import { useTrans } from '~/hooks/use-trans'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { useCallback, useEffect, useState } from 'react'
import CusServiceCatalogAdd from '../cr-service-catalog-add'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { SearchIcon } from 'lucide-react'
import { Input } from '~/shadcn/input'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import { customerServiceTypeApi } from '../../cr-service-type/cr-service-type.api'
import { useSearchParams } from 'react-router-dom'
import CusServiceCatalogAddAll from '../cr-service-catalog-add/cr-service-catalog-add-all'

export function CusServiceCatalogList() {
    const t = useTrans()

    const [openAddAll, setOpenAddAll] = useState(false)
    const [openAdd, setOpenAdd] = useState(false)
    const [typeAdd, setTypeAdd] = useState<'group' | 'child' | 'cate'>('group')
    const [searchParams, setSearchParams] = useSearchParams()
    const keywordParam = searchParams.get('keyword') || ''
    const [keyword, setKeyword] = useState(keywordParam)

    const serviceTypePagams = searchParams.get('serviceType')

    const { data: items, isLoading } = useQuery({
        queryKey: ['service-catalog', serviceTypePagams, keywordParam],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                isActived: 1,
                ServTypeId: serviceTypePagams ? Number(serviceTypePagams) : undefined,
                Search: keywordParam
            })
    })

    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword !== keywordParam) {
                setSearchParams((prev) => {
                    if (keyword) {
                        prev.set('keyword', keyword)
                    } else {
                        prev.delete('keyword')
                    }
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    const createMutation = useMutation({
        mutationFn: customerServiceCatalogApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['service-catalog'] })
            toastSuccess({ keyLang: 'Thêm chỉ tiêu thành công' })
            setOpenAdd(false)
            setOpenAddAll(false)
        },
        onError: () => toastError({ keyLang: 'Thêm chỉ tiêu thất bại' })
    })

    const { data: serviceTypeOptions } = useQuery({
        queryKey: ['service-catalog-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            }),
        select: (data) => [...data.map((item) => ({ id: item.id, name: item.stName }))]
    })

    const handleFilterChange = useCallback(
        (key: string, value?: string) => {
            setSearchParams((prev) => {
                if (value) {
                    prev.set(key, value)
                } else {
                    prev.delete(key)
                }
                return prev
            })
        },
        [setSearchParams]
    )

    const handleAdd = (data: any) =>
        createMutation.mutate({
            ...data,
            isActived: 1
        })

    const handleOpenAddService = (type: 'group' | 'child' | 'cate') => {
        setTypeAdd(type)
        setOpenAdd(true)
    }

    return (
        <div className='flex flex-col h-screen overflow-hidden'>
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={typeAdd === 'group' ? t('Thêm mới nhóm dịch vụ') : t('Thêm mới dịch vụ')}
                descriptionKey={t(`Nhập thông tin ${typeAdd === 'group' ? 'nhóm' : ''} dịch vụ`)}
            >
                <CusServiceCatalogAdd onSuccess={handleAdd} type={typeAdd} />
            </WrapDialogForm>

            <CusServiceCatalogAddAll openAddAll={openAddAll} setOpenAddAll={setOpenAddAll} onSuccess={handleAdd} />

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
            <Main className='flex-1 flex flex-col min-h-0 bg-[#f9f9f9] dark:bg-[#1E1E1E] p-4 pb-2'>
                <div className='flex flex-col h-full gap-2'>
                    <div className='flex items-center justify-between gap-4 mb-2'>
                        <Breadcrumb paths={[t('Thiết lập'), t('Chỉ tiêu đo đạc/phân tích')]} />

                        <div className='flex items-center gap-2'>
                            <div className='relative w-full max-w-xs'>
                                <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                <Input
                                    placeholder={t('Tìm kiếm chỉ tiêu..')}
                                    className='pl-9 bg-white h-8 rounded w-[200px]'
                                    value={keyword}
                                    onChange={(e) => setKeyword(e.target.value)}
                                />
                            </div>
                            <CusSelectDropdown
                                allLabel='Tất cả phân loại'
                                defaultLabel='Phân loại'
                                options={serviceTypeOptions ?? []}
                                paramKey='serviceType'
                                selectedValue={serviceTypePagams || undefined}
                                onChange={handleFilterChange}
                            />
                            <ButtonAddShortCut
                                onShortcutTriggered={() => setOpenAddAll(true)}
                                isMenu={true}
                                optionMenu={[
                                    {
                                        action: () => handleOpenAddService('cate'),
                                        title: 'Thêm danh mục'
                                    },
                                    {
                                        action: () => handleOpenAddService('group'),
                                        title: 'Thêm nhóm chỉ tiêu (combo)'
                                    },
                                    {
                                        action: () => handleOpenAddService('child'),
                                        title: 'Thêm chỉ tiêu đơn'
                                    }
                                ]}
                            />
                        </div>
                    </div>

                    <ServiceList services={items ?? []} isLoading={isLoading} />
                </div>
            </Main>
        </div>
    )
}
