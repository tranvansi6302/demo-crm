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
import { defineTestMethodApi } from '../df-test-method-catalog.api'
import type { DefineTestMethodFormType, DefineTestMethodReqType, DefineTestMethodResType } from '../df-test-method-catalog.type'
import { useSearchParams } from 'react-router-dom'
import { mapIsActivedParam } from '~/utils/format'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import DefineTestMethodForm from '../df-test-method-catalog-form'

export function DefineTestMethodList() {
    const t = useTrans()
    const { canAdd } = usePermission()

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
        queryKey: ['define-test-method', filterActive],
        queryFn: () =>
            defineTestMethodApi.getAll({
                isActived: mapIsActivedParam(filterActive)
            })
    })

    const createMutation = useMutation({
        mutationFn: defineTestMethodApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-test-method'] })
            toastSuccess({ keyLang: 'ERP_ANALYSIS_METHOD_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_ANALYSIS_METHOD_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineTestMethodReqType }) => defineTestMethodApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-test-method'] })
            toastSuccess({ keyLang: 'ERP_ANALYSIS_METHOD_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_ANALYSIS_METHOD_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineTestMethodApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-test-method'] })
            toastSuccess({ keyLang: 'ERP_ANALYSIS_METHOD_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_ANALYSIS_METHOD_DELETE_FAIL' })
    })

    const handleAdd = (data: DefineTestMethodFormType) =>
        createMutation.mutate({
            ...data,
            isActived: data.isActived ? 1 : 0
        })

    const handleEdit = (item: DefineTestMethodResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }

    const handleUpdate = (data: DefineTestMethodFormType) => {
        if (selectedId)
            updateMutation.mutate({
                id: selectedId,
                data: {
                    ...data,
                    isActived: data.isActived ? 1 : 0
                }
            })
    }

    const handleDelete = (item: DefineTestMethodResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.tmName}</strong>?{' '}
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
                titleKey={t('ERP_ANALYSIS_METHOD_ADD_TITLE')}
                descriptionKey={t('ERP_ANALYSIS_METHOD_ADD_TITLE_DES')}
            >
                <DefineTestMethodForm onSuccess={handleAdd} isLoading={createMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_ANALYSIS_METHOD_UPDATE_TITLE')}
                descriptionKey={t('ERP_ANALYSIS_METHOD_UPDATE_TITLE_DES')}
            >
                <DefineTestMethodForm
                    editId={selectedId || undefined}
                    onSuccess={handleUpdate}
                    isLoading={updateMutation.isPending}
                />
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
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_ANALYSIS_METHOD_TITLE')]} />

                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
