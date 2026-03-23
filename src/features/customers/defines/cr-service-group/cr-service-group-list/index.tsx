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
import CusTypeForm from '../cr-service-group-form'
import { customerServiceGroupApi } from '../cr-service-group.api'
import type { CusServiceGroupFormReqType, CusServiceGroupResType } from '../cr-service-group.type'

export function CusServiceGroupList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const { openConfirm } = useDialogConfirmStore()

    const { data: items, refetch } = useQuery({
        queryKey: ['type'],
        queryFn: () => customerServiceGroupApi.getAll({})
    })

    const createMutation = useMutation({
        mutationFn: customerServiceGroupApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['type'] })
            toastSuccess({ keyLang: 'Thêm nhóm dịch vụ thành công' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Thêm nhóm dịch vụ thấp bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: CusServiceGroupFormReqType }) =>
            customerServiceGroupApi.update(id, {
                sgName: data.sgName,
                isActived: data.isActived ? 1 : 0
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['type'] })
            toastSuccess({ keyLang: 'Câp nhật nhóm dịch vụ thành công' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Câp nhật nhóm dịch vụ thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: customerServiceGroupApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['type'] })
            toastSuccess({ keyLang: 'Xóa nhóm dịch vụ thành công' })
            refetch()
        },
        onError: () => toastError({ keyLang: 'Xóa nhóm dịch vụ thất bại' })
    })

    const handleAdd = (data: CusServiceGroupFormReqType) =>
        createMutation.mutate({
            sgName: data.sgName,
            isActived: data.isActived ? 1 : 0
        })

    const handleEdit = (item: CusServiceGroupResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }
    const handleUpdate = (data: CusServiceGroupFormReqType) => {
        if (selectedId) updateMutation.mutate({ id: selectedId, data })
    }
    const handleDelete = (item: CusServiceGroupResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.sgName}</strong>
                    ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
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
                titleKey={t('Thêm nhóm dịch vụ')}
                descriptionKey={t('Nhập thông tin chi tiết')}
            >
                <CusTypeForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật nhóm dịch vụ')}
                descriptionKey={t('Nhập thông tin chi tiết')}
            >
                <CusTypeForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={[t('Thiết lập'), t('Nhóm dịch vụ')]} />
                        <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
