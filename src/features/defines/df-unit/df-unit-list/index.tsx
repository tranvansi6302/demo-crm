import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Breadcrumb } from '~/components/bread-crumb'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'

import { queryClient } from '~/config/query-client.config'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { defineUnitApi } from '../df-unit.api'
import type { DefineUnitFromType, DefineUnitReqType, DefineUnitResType } from '../df-unit.type'
import { useSearchParams } from 'react-router-dom'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { createFilterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { mapIsActivedParam } from '~/utils/format'
import { useAuthStore } from '~/stores/auth.store'
import DefineUnitForm from '../df-unit-form'

export function DefineUnitList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { info } = useAuthStore()

    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const { openConfirm } = useDialogConfirmStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: items } = useQuery({
        queryKey: ['define-unit', filterActive],
        queryFn: () =>
            defineUnitApi.getAll({
                isActived: mapIsActivedParam(filterActive)
            })
    })

    const createMutation = useMutation({
        mutationFn: defineUnitApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-unit'] })
            toastSuccess({ keyLang: 'ERP_UNIT_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_UNIT_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineUnitReqType }) => defineUnitApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-unit'] })
            toastSuccess({ keyLang: 'ERP_UNIT_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_UNIT_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineUnitApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-unit'] })
            toastSuccess({ keyLang: 'ERP_UNIT_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_UNIT_DELETE_FAIL' })
    })

    const handleAdd = (data: DefineUnitFromType) =>
        createMutation.mutate({
            ...data,
            isActived: data.isActived ? 1 : 0
        })

    const handleEdit = (item: DefineUnitResType) => {
        setSelectedId(String(item.id))
        setOpenEdit(true)
    }
    const handleUpdate = (data: DefineUnitFromType) => {
        if (selectedId)
            updateMutation.mutate({
                id: selectedId,
                data: {
                    ...data,
                    isActived: data.isActived ? 1 : 0
                }
            })
    }
    const handleDelete = (item: DefineUnitResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.untName}</strong>?{' '}
                    <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),

            onConfirm: () => deleteMutation.mutate(String(item.id))
        })
    }

    const columns = createColumns(handleEdit, handleDelete)

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('ERP_UNIT_ADD_TITLE')}
                descriptionKey={t('ERP_UNIT_ADD_TITLE_DES')}
            >
                <DefineUnitForm onSuccess={handleAdd} isLoading={createMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_UNIT_UPDATE_TITLE')}
                descriptionKey={t('ERP_UNIT_UPDATE_TITLE_DES')}
            >
                <DefineUnitForm editId={selectedId || undefined} onSuccess={handleUpdate} isLoading={updateMutation.isPending} />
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='space-y-4'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), 'Khai báo', t('Đơn vị tính')]} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown
                                options={createFilterOptions(info?.empCode)}
                                value={filterActive}
                                onChange={setFilterActive}
                            />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
