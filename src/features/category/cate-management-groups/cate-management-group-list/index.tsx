import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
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

import ManagementGroupForm from '../cate-management-group-form'
import { managementGroupApi } from '../cate-management-group.api'
import type { ManagementGroupResType } from '../cate-management-group.type'
import { createColumns } from './columns'
import { filterOptions } from '../../cate-company/mocks/filter-options'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import LangText from '~/components/lang-text'

export function ManagementGroupList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [searchParams, setSearchParams] = useSearchParams()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const isActivedParam = searchParams.get('isActived')
    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: items, isLoading } = useQuery({
        queryKey: ['managementGroups', filterActive],
        queryFn: () => {
            const isActived = filterActive === 'all' ? undefined : filterActive === 'true'
            return managementGroupApi.getAll(isActived)
        }
    })

    const createMutation = useMutation({
        mutationFn: managementGroupApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['managementGroups'] })
            toastSuccess({ keyLang: 'Thêm nhóm quản lý thành công' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'Thêm nhóm quản lý thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => managementGroupApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['managementGroups'] })
            toastSuccess({ keyLang: 'Cập nhật nhóm quản lý thành công' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'Cập nhật nhóm quản lý thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: managementGroupApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['managementGroups'] })
            toastSuccess({ keyLang: 'Xóa nhóm quản lý thành công' })
        },
        onError: () => toastError({ keyLang: 'Xóa nhóm quản lý thất bại' })
    })

    const handleAdd = (data: any) => createMutation.mutate(data)
    const handleEdit = (item: ManagementGroupResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: any) => {
        if (selectedId) updateMutation.mutate({ id: String(selectedId), data })
    }
    const handleDelete = (item: ManagementGroupResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' />{' '}
                    <strong className='text-destructive'>{item.manGroupName}</strong>? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey='Thêm mới nhóm quản lý'
                descriptionKey='Nhập thông tin nhóm quản lý mới'
            >
                <ManagementGroupForm onSuccess={handleAdd} isLoading={createMutation.isPending || updateMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey='Chỉnh sửa nhóm quản lý'
                descriptionKey='Cập nhật thông tin nhóm quản lý'
            >
                <ManagementGroupForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={['Danh mục', 'Nhóm quản lý']} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} isLoading={isLoading} />
                </div>
            </Main>
        </div>
    )
}
