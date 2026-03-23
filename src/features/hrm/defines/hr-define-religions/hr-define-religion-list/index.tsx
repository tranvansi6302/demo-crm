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
import ReligionForm from '../hr-define-religion-form'
import { religionApi } from '../hr-define-religion.api'
import type { ReligionFormReqType, ReligionResType } from '../hr-define-religion.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function ReligionList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [selectedReligionId, setSelectedReligionId] = useState<number | null>(null)

    const { data: religions } = useQuery({
        queryKey: ['religions'],
        queryFn: () => religionApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: religionApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['religions'] })
            toastSuccess({ keyLang: 'ERP_HR_RELIGION_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_RELIGION_TOAST_ADD_FAIL' })
        }
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: ReligionFormReqType }) => religionApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['religions'] })
            toastSuccess({ keyLang: 'ERP_HR_RELIGION_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedReligionId(null)
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_RELIGION_TOAST_UPDATE_FAIL' })
        }
    })

    const deleteMutation = useMutation({
        mutationFn: religionApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['religions'] })
            toastSuccess({ keyLang: 'ERP_HR_RELIGION_TOAST_DELETE_SUCCESS' })
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_RELIGION_TOAST_DELETE_FAIL' })
        }
    })

    const handleAdd = (data: ReligionFormReqType) => {
        createMutation.mutate(data)
    }

    const handleEdit = (religion: ReligionResType) => {
        setSelectedReligionId(religion.id)
        setOpenEdit(true)
    }

    const handleUpdate = (data: ReligionFormReqType) => {
        if (selectedReligionId) {
            updateMutation.mutate({ id: String(selectedReligionId), data })
        }
    }

    const handleDelete = (item: ReligionResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.religionName}</strong>? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey={t('ERP_HR_RELIGION_ADD')}
                descriptionKey={t('ERP_HR_RELIGION_ADD_DESC')}
            >
                <ReligionForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_RELIGION_EDIT')}
                descriptionKey={t('ERP_HR_RELIGION_UPDATE_DESC')}
            >
                <ReligionForm editId={selectedReligionId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Khai báo', t('ERP_HR_RELIGION_TITLE')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={religions || []} />
                </div>
            </Main>
        </div>
    )
}
