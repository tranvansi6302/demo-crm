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
import type { DefineMailFormType, DefineMailReqType, DefineMailResType } from '../df-mail.type'
import { defineMailApi } from '../df-mail.api'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { useSearchParams } from 'react-router-dom'
import DefineMailForm from '../df-mail-form'
import { useAuthStore } from '~/stores/auth.store'

export function DefineMailList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const { openConfirm } = useDialogConfirmStore()
    const { info } = useAuthStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: mailConfig, refetch: refetchMail } = useQuery({
        queryKey: ['define-mail', info?.companyId],
        queryFn: async () => {
            try {
                return await defineMailApi.getByCompanyId(Number(info?.companyId))
            } catch (error: any) {
                // Nếu không tìm thấy (404), trả về null thay vì throw error
                if (error?.statusCode === 404) {
                    return null
                }
                throw error
            }
        },
        enabled: !!info?.companyId,
        retry: false
    })

    const createMutation = useMutation({
        mutationFn: defineMailApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-mail'] })
            toastSuccess({ keyLang: 'Thêm cấu hình email thành công' })
            setOpenAdd(false)
            refetchMail()
        },
        onError: () => toastError({ keyLang: 'Thêm cấu hình email thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineMailReqType }) => defineMailApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-mail'] })
            toastSuccess({ keyLang: 'Cập nhật cấu hình email thành công' })
            setOpenEdit(false)
            setSelectedId(null)
            refetchMail()
        },
        onError: () => toastError({ keyLang: 'Cập nhật cấu hình email thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineMailApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-mail'] })
            toastSuccess({ keyLang: 'Xóa cấu hình email thành công' })
            refetchMail()
        },
        onError: () => {
            toastError({ keyLang: 'Xóa cấu hình email thất bại' })
        }
    })

    const handleAdd = (data: DefineMailFormType) => {
        createMutation.mutate({
            ...data,
            isActived: typeof data.isActived === 'boolean' ? (data.isActived ? 1 : 0) : data.isActived
        })
    }

    const handleEdit = (item: DefineMailResType) => {
        setSelectedId(String(item.id))
        setOpenEdit(true)
    }

    const handleUpdate = (data: DefineMailFormType) => {
        if (selectedId)
            updateMutation.mutate({
                id: selectedId,
                data: {
                    ...data,
                    isActived: typeof data.isActived === 'boolean' ? (data.isActived ? 1 : 0) : data.isActived
                }
            })
    }

    const handleDelete = (item: DefineMailResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.displayName}</strong>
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
                titleKey={t('Thêm cấu hình email')}
                descriptionKey={t('Nhập thông tin cấu hình email')}
            >
                <DefineMailForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật cấu hình email')}
                descriptionKey={t('Cập nhật thông tin cấu hình email')}
            >
                <DefineMailForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={['Định nghĩa', 'Cấu hình email']} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} disabled={!!mailConfig} />}
                        </div>
                    </div>
                    <DataTable columns={columns} data={mailConfig ? [mailConfig] : []} />
                </div>
            </Main>
        </div>
    )
}
