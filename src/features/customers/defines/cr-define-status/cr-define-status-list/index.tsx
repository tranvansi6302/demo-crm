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
import { customerStatusApi } from '../cr-define-status.api'
import type { CusStatusFormReqType, CusStatusResType } from '../cr-define-status.type'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import CusStatusForm from '../cr-define-status-form'

export function CusStatusList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const { openConfirm } = useDialogConfirmStore()

    const { data: items, refetch } = useQuery({
        queryKey: ['status'],
        queryFn: () => customerStatusApi.getAll({})
    })
    console.log('items', items)

    const createMutation = useMutation({
        mutationFn: customerStatusApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stauts'] })
            toastSuccess({ keyLang: 'ERP_CR_STATUS_TOAST_CREATE_SUCCESS' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_CR_STATUS_TOAST_CREATE_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: CusStatusFormReqType }) => customerStatusApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stauts'] })
            toastSuccess({ keyLang: 'ERP_CR_STATUS_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_CR_STATUS_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: customerStatusApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['stauts'] })
            toastSuccess({ keyLang: 'ERP_CR_STATUS_TOAST_DELETE_SUCCESS' })
            refetch()
        },
        onError: () => toastError({ keyLang: 'ERP_CR_STATUS_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: CusStatusFormReqType) => createMutation.mutate(data)

    const handleEdit = (item: CusStatusResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: CusStatusFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: selectedId, data })
    }
    const handleDelete = (item: CusStatusResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.cusStatusName}</strong>? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey={t('ERP_CR_STATUS_CREATE')}
                descriptionKey={t('ERP_CR_STATUS_CREATE_INFO')}
            >
                <CusStatusForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_CR_STATUS_EDIT')}
                descriptionKey={t('ERP_CR_STATUS_UPDATE_INFO')}
            >
                <CusStatusForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_CR_STATUS_LIST')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
