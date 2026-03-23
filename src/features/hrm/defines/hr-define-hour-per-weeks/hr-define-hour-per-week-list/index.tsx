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
import HourPerWeekForm from '../hr-define-hour-per-week-form'
import { hourPerWeekApi } from '../hr-define-hour-per-week.api'
import type { HourPerWeekFormReqType, HourPerWeekResType } from '../hr-define-hour-per-week.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function HourPerWeekList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items } = useQuery({
        queryKey: ['hourPerWeeks'],
        queryFn: () => hourPerWeekApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: hourPerWeekApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hourPerWeeks'] })
            toastSuccess({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: HourPerWeekFormReqType }) => hourPerWeekApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hourPerWeeks'] })
            toastSuccess({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: hourPerWeekApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hourPerWeeks'] })
            toastSuccess({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_HR_H_PER_WEEK_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: HourPerWeekFormReqType) => createMutation.mutate(data)
    const handleEdit = (item: HourPerWeekResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: HourPerWeekFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: HourPerWeekResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.day}</strong>?{' '}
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
                titleKey={t('ERP_HR_H_PER_WEEK_ADD')}
                descriptionKey={t('ERP_HR_H_PER_WEEK_ADD_DESC')}
            >
                <HourPerWeekForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_H_PER_WEEK_EDIT')}
                descriptionKey={t('ERP_HR_H_PER_WEEK_UPDATE_DESC')}
            >
                <HourPerWeekForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), t('ERP_HR_H_PER_WEEK_TITLE')]} />

                        <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
