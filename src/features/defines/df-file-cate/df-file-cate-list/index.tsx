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
import type { DefineFileCateFormType, DefineFileCateReqType, DefineFileCateResType } from '../df-file-cate.type'
import { defineFileCateApi } from '../df-file-cate.api'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { useSearchParams } from 'react-router-dom'
import { mapIsActivedParam } from '~/utils/format'
import DefineFileForm from '../df-file-cate-form'

export function DefineFileCate() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const { openConfirm } = useDialogConfirmStore()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: items, refetch } = useQuery({
        queryKey: ['define-file-cate', filterActive],
        queryFn: () =>
            defineFileCateApi.getAll({
                isActived: mapIsActivedParam(filterActive)
            })
    })

    const createMutation = useMutation({
        mutationFn: defineFileCateApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-file-cate'] })
            toastSuccess({ keyLang: 'Thêm danh mục tài liệu thành công' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Thêm danh mục tài liệu thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineFileCateReqType }) => defineFileCateApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-file-cate'] })
            toastSuccess({ keyLang: 'Cập nhật danh mục tài liệu thành công' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Cập nhật danh mục tài liệu thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineFileCateApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-file-cate'] })
            toastSuccess({ keyLang: 'Xóa danh mục tài liệu thành công' })
            refetch()
        },
        onError: () => {
            toastError({ keyLang: 'Xóa danh mục tài liệu thất bại' })
        }
    })

    const handleAdd = (data: DefineFileCateFormType) =>
        createMutation.mutate({
            ...data,
            isActived: data.isActived ? 1 : 0
        })

    const handleEdit = (item: DefineFileCateResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }

    const handleUpdate = (data: DefineFileCateFormType) => {
        if (selectedId)
            updateMutation.mutate({
                id: selectedId,
                data: {
                    ...data,
                    isActived: data.isActived ? 1 : 0
                }
            })
    }

    const handleDelete = (item: DefineFileCateResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.name}</strong>?{' '}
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
                titleKey={t('Thêm danh mục tài liệu')}
                descriptionKey={t('Nhập thông tin danh mục tài liệu')}
            >
                <DefineFileForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật danh mục tài liệu')}
                descriptionKey={t('Cập nhật thông tin danh mục tài liệu')}
            >
                <DefineFileForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={['Định nghĩa', 'Danh mục tài liệu']} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} />
                </div>
            </Main>
        </div>
    )
}
