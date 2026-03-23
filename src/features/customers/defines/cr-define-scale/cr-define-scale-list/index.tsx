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
import type { CusScaleFormReqType, CusScaleResType } from '../cr-define-scale.type'
import { customerScaleApi } from '../cr-define-scale.api'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import CusScaleForm from '../cr-define-scale-form'

export function CusScaleList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const { openConfirm } = useDialogConfirmStore()

    const { data: items, refetch } = useQuery({
        queryKey: ['scale'],
        queryFn: () => customerScaleApi.getAll({})
    })
    console.log('items', items)

    const createMutation = useMutation({
        mutationFn: customerScaleApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['scale'] })
            toastSuccess({ keyLang: 'ERP_SR_SCALE_TOAST_CREATE_SUCCESS' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_SR_SCALE_TOAST_CREATE_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: CusScaleFormReqType }) => customerScaleApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['scale'] })
            toastSuccess({ keyLang: 'ERP_SR_SCALE_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_SR_SCALE_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: customerScaleApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['scale'] })
            toastSuccess({ keyLang: 'ERP_SR_SCALE_TOAST_DELETE_SUCCESS' })
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_SR_SCALE_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: CusScaleFormReqType) => createMutation.mutate(data)

    const handleEdit = (item: CusScaleResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: CusScaleFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: selectedId, data })
    }
    const handleDelete = (item: CusScaleResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.cusScaleName}</strong>?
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
                titleKey={t('ERP_CR_SCALE_CREATE')}
                descriptionKey={t('ERP_CR_SCALE_CREATE_INFO')}
            >
                <CusScaleForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_CR_SCALE_EDIT')}
                descriptionKey={t('ERP_CR_SCALE_UPDATE_INFO')}
            >
                <CusScaleForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_CR_SCALE_LIST')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
