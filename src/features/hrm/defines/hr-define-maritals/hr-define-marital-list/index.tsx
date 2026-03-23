import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Breadcrumb } from '~/components/bread-crumb'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { queryClient } from '~/config/query-client.config'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import MaritalForm from '../hr-define-marital-form'
import { maritalApi } from '../hr-define-marital.api'
import type { MaritalFormReqType, MaritalResType } from '../hr-define-marital.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function MaritalList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items } = useQuery({
        queryKey: ['maritals'],
        queryFn: () => maritalApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: maritalApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['maritals'] })
            toastSuccess({ keyLang: 'ERP_HR_MARITAL_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_MARITAL_TOAST_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: MaritalFormReqType }) => maritalApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['maritals'] })
            toastSuccess({ keyLang: 'ERP_HR_MARITAL_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_MARITAL_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: maritalApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['maritals'] })
            toastSuccess({ keyLang: 'ERP_HR_MARITAL_TOAST_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_HR_MARITAL_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: MaritalFormReqType) => createMutation.mutate(data)
    const handleEdit = (item: MaritalResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: MaritalFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: MaritalResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.maritalName}</strong>
                    ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey={t('ERP_HR_MARITAL_ADD')}
                descriptionKey={t('ERP_HR_MARITAL_ADD_DESC')}
            >
                <MaritalForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_MARITAL_EDIT')}
                descriptionKey={t('ERP_HR_MARITAL_UPDATE_DESC')}
            >
                <MaritalForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                    <div className='flex items-center justify-between mb-2'>
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Khai báo', t('ERP_HR_MARITAL_TITLE')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
