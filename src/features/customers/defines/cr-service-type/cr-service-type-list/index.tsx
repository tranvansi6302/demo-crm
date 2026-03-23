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
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { customerServiceTypeApi } from '../cr-service-type.api'
import CusServiceTypeForm from '../cr-service-type-form'
import type { CusServiceTypeFormType, CusServiceTypeReqType, CusServiceTypeResType } from '../cr-service-type.type'

export function CustomerServiceTypeList() {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const { canAdd } = usePermission()
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { data: items } = useQuery({
        queryKey: ['cus-service-type'],
        queryFn: () => customerServiceTypeApi.getAll({})
    })

    const createMutation = useMutation({
        mutationFn: customerServiceTypeApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cus-service-type'] })
            toastSuccess({ keyLang: 'Thêm phân loại chỉ tiêu thành công' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'Thêm phân loại chỉ tiêu thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: CusServiceTypeReqType }) => customerServiceTypeApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cus-service-type'] })
            toastSuccess({ keyLang: 'Cập nhật phân loại chỉ tiêu thành công' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'Cập nhật phân loại chỉ tiêu thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: customerServiceTypeApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cus-service-type'] })
            toastSuccess({ keyLang: 'Xóa phân loại chỉ tiêu thành công' })
        },
        onError: () => toastError({ keyLang: 'Xóa phân loại chỉ tiêu thất bại' })
    })

    const handleAdd = (data: CusServiceTypeFormType) =>
        createMutation.mutate({
            ...data,
            stOrder: 0,
            isActived: data.isActived ? 1 : 0
        })
    const handleEdit = (item: CusServiceTypeResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: CusServiceTypeFormType) => {
        if (selectedId)
            updateMutation.mutate({
                id: String(selectedId),
                data: {
                    ...data,
                    stOrder: 0,
                    isActived: data.isActived ? 1 : 0
                }
            })
    }
    const handleDelete = (item: CusServiceTypeResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.stName}</strong>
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
                titleKey={t('Thêm mới phân loại chỉ tiêu')}
                descriptionKey={t('Nhập thông tin phân loại chỉ tiêu')}
            >
                <CusServiceTypeForm onSuccess={handleAdd} isLoading={createMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật phân loại chỉ tiêu')}
                descriptionKey={t('Nhập thông tin phân loại chỉ tiêu')}
            >
                <CusServiceTypeForm
                    editId={selectedId || undefined}
                    onSuccess={handleUpdate}
                    isLoading={updateMutation.isPending}
                />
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
                        <Breadcrumb paths={[t('Thiết lập'), t('Phân loại chỉ tiêu')]} />
                        {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
