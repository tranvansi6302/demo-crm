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
import EmployeeRoleForm from '../hr-define-employee-role-form'
import { employeeRoleApi } from '../hr-define-employee-role.api'
import type { EmployeeRoleFormReqType, EmployeeRoleResType } from '../hr-define-employee-role.type'
import { createColumns } from './columns'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export function EmployeeRoleList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const { canAdd } = usePermission()
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items } = useQuery({
        queryKey: ['employeeRoles'],
        queryFn: () => employeeRoleApi.getAll()
    })

    const createMutation = useMutation({
        mutationFn: employeeRoleApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employeeRoles'] })
            toastSuccess({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_ADD_SUCCESS' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_ADD_FAIL' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: EmployeeRoleFormReqType }) => employeeRoleApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employeeRoles'] })
            toastSuccess({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_UPDATE_SUCCESS' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_UPDATE_FAIL' })
    })

    const deleteMutation = useMutation({
        mutationFn: employeeRoleApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employeeRoles'] })
            toastSuccess({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_DELETE_SUCCESS' })
        },
        onError: () => toastError({ keyLang: 'ERP_HR_EMP_ROLE_TOAST_DELETE_FAIL' })
    })

    const handleAdd = (data: EmployeeRoleFormReqType) => createMutation.mutate(data)
    const handleEdit = (item: EmployeeRoleResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: EmployeeRoleFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: EmployeeRoleResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.empRoleName}</strong>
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
                titleKey={t('ERP_HR_EMP_ROLE_ADD')}
                descriptionKey={t('ERP_HR_EMP_ROLE_ADD_DESC')}
            >
                <EmployeeRoleForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('ERP_HR_EMP_ROLE_EDIT')}
                descriptionKey={t('ERP_HR_EMP_ROLE_UPDATE_DESC')}
            >
                <EmployeeRoleForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Khai báo', t('Vai trò/chức vụ')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
