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
import ContractTypeForm from '../hr-define-contract-type-form'
import { contractTypeApi } from '../hr-define-contract-type.api'
import type { ContractTypeFormReqType, ContractTypeResType } from '../hr-define-contract-type.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function ContractTypeList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items } = useQuery({
        queryKey: ['contractTypes'],
        queryFn: () => contractTypeApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: contractTypeApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
            toastSuccess({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: ContractTypeFormReqType }) => contractTypeApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
            toastSuccess({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: contractTypeApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
            toastSuccess({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_HR_CONTRACT_TYPE_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: ContractTypeFormReqType) => createMutation.mutate(data)
    const handleEdit = (item: ContractTypeResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: ContractTypeFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: ContractTypeResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.contractTypeName}</strong>?{' '}
                    <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),
            actionText: t('ERP_COMMON_DELETE'),

            cancelText: t('ERP_DIA_CANCEL_BTN'),

            onConfirm: () => deleteMutation.mutate(String(item.id))
        })
    }

    const columns = createColumns(handleEdit, handleDelete)

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('ERP_HR_CONTRACT_TYPE_ADD')}
                descriptionKey={t('ERP_HR_CONTRACT_TYPE_ADD_DESC')}
            >
                <ContractTypeForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_CONTRACT_TYPE_EDIT')}
                descriptionKey={t('ERP_HR_CONTRACT_TYPE_UPDATE_DESC')}
            >
                <ContractTypeForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), t('ERP_HR_CONTRACT_TYPE_TITLE')]} />

                        <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
