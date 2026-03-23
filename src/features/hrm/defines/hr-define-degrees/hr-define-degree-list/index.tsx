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
import DegreeForm from '../hr-define-degree-form'
import { degreeApi } from '../hr-define-degree.api'
import type { DegreeFormReqType, DegreeResType } from '../hr-define-degree.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function DegreeList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)

    const [selectedDegreeId, setSelectedDegreeId] = useState<number | null>(null)

    // Get all degrees
    const { data: degrees, isLoading } = useQuery({
        queryKey: ['degrees'],
        queryFn: () => degreeApi.getAll()
    })

    // Create mutation
    const createMutation = useMutation({
        mutationFn: degreeApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['degrees'] })
            toastSuccess({ keyLang: 'ERP_HR_DEGREE_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_DEGREE_TOAST_ADD_FAIL' })
        }
    })

    // Update mutation
    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DegreeFormReqType }) => degreeApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['degrees'] })
            toastSuccess({ keyLang: 'ERP_HR_DEGREE_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedDegreeId(null)
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_DEGREE_TOAST_UPDATE_FAIL' })
        }
    })

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: degreeApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['degrees'] })
            toastSuccess({ keyLang: 'ERP_HR_DEGREE_TOAST_DELETE_SUCCESS' })
        },
        onError: () => {
            toastError({ keyLang: 'ERP_HR_DEGREE_TOAST_DELETE_FAIL' })
        }
    })

    const handleAdd = (data: DegreeFormReqType) => {
        createMutation.mutate(data)
    }

    const handleEdit = (degree: DegreeResType) => {
        setSelectedDegreeId(degree.id)
        setOpenEdit(true)
    }

    const handleUpdate = (data: DegreeFormReqType) => {
        if (selectedDegreeId) {
            updateMutation.mutate({ id: String(selectedDegreeId), data })
        }
    }

    const handleDelete = (item: DegreeResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.degreeName}</strong>?{' '}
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
            {/* Add Dialog */}
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('ERP_HR_DEGREE_ADD')}
                descriptionKey={t('ERP_HR_DEGREE_ADD_DESC')}
            >
                <DegreeForm onSuccess={handleAdd} />
            </WrapDialogForm>

            {/* Edit Dialog */}
            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_DEGREE_EDIT')}
                descriptionKey={t('ERP_HR_DEGREE_UPDATE_DESC')}
            >
                <DegreeForm editId={selectedDegreeId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Khai báo', t('ERP_HR_DEGREE_TITLE')]} />

                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={degrees || []} isLoading={isLoading} />
                    {/* Pagination - Moved to footer */}
                </div>
            </Main>
        </div>
    )
}
