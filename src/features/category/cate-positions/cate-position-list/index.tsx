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

import PositionForm from '../cate-position-form'
import { positionApi } from '../cate-position.api'
import type { PositionResType } from '../cate-position.type'
import { createColumns } from './columns'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import LangText from '~/components/lang-text'

export function PositionList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items, isLoading } = useQuery({
        queryKey: ['positions'],
        queryFn: () => positionApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: positionApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['positions'] })
            toastSuccess({ keyLang: 'ERP_POSITION_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_POSITION_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => positionApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['positions'] })
            toastSuccess({ keyLang: 'ERP_POSITION_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_POSITION_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: positionApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['positions'] })
            toastSuccess({ keyLang: 'ERP_POSITION_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_POSITION_DELETE_FAIL' })
    })

    const handleAdd = (data: any) => createMutation.mutate(data)
    const handleEdit = (item: PositionResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: any) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: PositionResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.positionName}</strong>? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey={t('ERP_POSITION_ADD_TITLE')}
                descriptionKey={t('ERP_POSITION_ADD_TITLE_DES')}
            >
                <PositionForm onSuccess={handleAdd} isLoading={createMutation.isPending || updateMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_POSITION_EDIT_TITLE')}
                descriptionKey={t('ERP_POSITION_UPDATE_TITLE_DES')}
            >
                <PositionForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_CPN_TB_CATEGORY'), t('ERP_POSITION_TITLE')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} isLoading={isLoading} />
                </div>
            </Main>
        </div>
    )
}
