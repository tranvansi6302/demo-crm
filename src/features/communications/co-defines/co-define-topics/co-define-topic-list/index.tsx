import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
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
import TopicForm from '../co-define-topic-form'
import { topicApi } from '../co-define-topic.api'
import type { TopicResType } from '../co-define-topic.type'
import { createColumns } from './columns'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import LangText from '~/components/lang-text'

const filterOptions = [
    { label: 'Trạng thái: tất cả', value: 'all' },
    { label: 'Trạng thái: hoạt động', value: 'true' },
    { label: 'Trạng thái: ngừng hoạt động', value: 'false' }
]

export function TopicList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const { openConfirm } = useDialogConfirmStore()
    const [searchParams, setSearchParams] = useSearchParams()

    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)

    const filterActive = searchParams.get('isActived') || 'all'
    const setFilterActive = (value: string) => {
        if (value === 'all') {
            searchParams.delete('isActived')
        } else {
            searchParams.set('isActived', value)
        }
        setSearchParams(searchParams)
    }

    const { data: items, isLoading } = useQuery({
        queryKey: ['topics', filterActive],
        queryFn: () => {
            const isActived = filterActive === 'all' ? undefined : filterActive === 'true'
            return topicApi.getAll(isActived)
        }
    })

    const createMutation = useMutation({
        mutationFn: topicApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['topics'] })
            toastSuccess({ keyLang: 'Thêm chủ đề thành công' })
            setOpenAdd(false)
        },
        onError: () => toastError({ keyLang: 'Thêm chủ đề thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => topicApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['topics'] })
            toastSuccess({ keyLang: 'Cập nhật chủ đề thành công' })
            setOpenEdit(false)
            setSelectedId(null)
        },
        onError: () => toastError({ keyLang: 'Cập nhật chủ đề thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: topicApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['topics'] })
            toastSuccess({ keyLang: 'Xóa chủ đề thành công' })
        },
        onError: () => toastError({ keyLang: 'Xóa chủ đề thất bại' })
    })

    const handleAdd = (data: any) => createMutation.mutate(data)
    const handleEdit = (item: TopicResType) => {
        setSelectedId(String(item.id))
        setOpenEdit(true)
    }
    const handleUpdate = (data: any) => {
        if (selectedId) updateMutation.mutate({ id: selectedId, data })
    }
    const handleDelete = (item: TopicResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> <strong className='text-destructive'>{item.tpName}</strong>?{' '}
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
                titleKey='Thêm mới chủ đề'
                descriptionKey='Nhập thông tin chủ đề mới'
            >
                <TopicForm onSuccess={handleAdd} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey='Chỉnh sửa chủ đề'
                descriptionKey='Cập nhật thông tin chủ đề'
            >
                <TopicForm editId={selectedId || undefined} onSuccess={handleUpdate} />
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
                        <Breadcrumb paths={['Truyền thông nội bộ', 'Khai báo', 'Chủ đề']} />
                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                        </div>
                    </div>
                    <DataTable columns={columns} data={items || []} isLoading={isLoading} />
                </div>
            </Main>
        </div>
    )
}
