import { useMutation, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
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
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { defineLangsApi } from '../df-langs.api'
import type { DefineLangsFormType, DefineLangsResType, DefineLangsUpdateReqType } from '../df-langs.type'
import DefineLangsForm from '../df-langs-form'
import { createColumns } from './columns'
import { CustomPagination } from '~/components/customs/cus-pagination'
import { Input } from '~/shadcn/input'

export function DefineLangs() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const [openAdd, setOpenAdd] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const pageSize = 20

    const { openConfirm } = useDialogConfirmStore()

    const { data: items, refetch } = useQuery({
        queryKey: ['define-langs'],
        queryFn: () => defineLangsApi.getAll()
    })

    const filteredItems = useMemo(() => {
        let res = items || []
        if (search) {
            const lower = search.toLowerCase()
            res = res.filter(
                (item) =>
                    (item.id && item.id.toLowerCase().includes(lower)) ||
                    (item.langDescription && item.langDescription.toLowerCase().includes(lower)) ||
                    (item.langVN && item.langVN.toLowerCase().includes(lower)) ||
                    (item.langEN && item.langEN.toLowerCase().includes(lower))
            )
        }
        return res
    }, [items, search])

    const paginatedItems = useMemo(() => {
        return filteredItems.slice((page - 1) * pageSize, page * pageSize)
    }, [filteredItems, page, pageSize])

    const createMutation = useMutation({
        mutationFn: defineLangsApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-langs'] })
            toastSuccess({ keyLang: 'Thêm ngôn ngữ thành công' })
            setOpenAdd(false)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Thêm ngôn ngữ thất bại' })
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: DefineLangsUpdateReqType }) => defineLangsApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-langs'] })
            toastSuccess({ keyLang: 'Cập nhật ngôn ngữ thành công' })
            setOpenEdit(false)
            setSelectedId(null)
            refetch()
        },
        onError: () => toastError({ keyLang: 'Cập nhật ngôn ngữ thất bại' })
    })

    const deleteMutation = useMutation({
        mutationFn: defineLangsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['define-langs'] })
            toastSuccess({ keyLang: 'Xóa ngôn ngữ thành công' })
            refetch()
        },
        onError: () => toastError({ keyLang: 'Xóa ngôn ngữ thất bại' })
    })

    const handleAdd = (data: DefineLangsFormType) => createMutation.mutate(data)

    const handleEdit = (item: DefineLangsResType) => {
        setSelectedId(item.id)
        setOpenEdit(true)
    }

    const handleUpdate = (data: DefineLangsFormType) => {
        if (selectedId) {
            const { id, ...payload } = data
            updateMutation.mutate({
                id: selectedId,
                data: payload
            })
        }
    }

    const handleUpdateCell = (id: string, columnId: string, value: string) => {
        const item = items?.find((i) => i.id === id)
        if (item) {
            const payload: DefineLangsUpdateReqType = {
                langDescription: item.langDescription,
                langVN: item.langVN,
                langEN: item.langEN,
                [columnId]: value
            }
            updateMutation.mutate({ id, data: payload })
        }
    }

    const handleDelete = (item: DefineLangsResType) => {
        openConfirm({
            title: t('ERP_DIA_CONFIRM_DELETE_TITLE'),
            description: (
                <div>
                    <LangText langKey='ERP_DIA_CONFIRM_DELETE' /> ngôn ngữ <strong className='text-destructive'>{item.id}</strong>
                    ? <LangText langKey='ERP_DIA_CANNOT_UNDO' />
                </div>
            ),
            onConfirm: () => deleteMutation.mutate(item.id)
        })
    }

    const columns = createColumns(handleEdit, handleDelete, handleUpdateCell)

    return (
        <div className='flex flex-col h-screen'>
            <WrapDialogForm
                open={openAdd}
                setOpen={setOpenAdd}
                titleKey={t('Thêm ngôn ngữ')}
                descriptionKey={t('Nhập thông tin ngôn ngữ mới')}
            >
                <DefineLangsForm onSuccess={handleAdd} isLoading={createMutation.isPending} />
            </WrapDialogForm>

            <WrapDialogForm
                open={openEdit}
                setOpen={setOpenEdit}
                titleKey={t('Cập nhật ngôn ngữ')}
                descriptionKey={t('Nhập thông tin ngôn ngữ cần cập nhật')}
            >
                <DefineLangsForm editId={selectedId || undefined} onSuccess={handleUpdate} isLoading={updateMutation.isPending} />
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e] overflow-hidden'>
                <div className='flex h-full gap-4'>
                    <div className='flex-1 flex flex-col min-w-0 pr-4 py-4 space-y-4 overflow-hidden'>
                        <div className='flex items-center justify-between shrink-0'>
                            <Breadcrumb paths={['Thiết lập', 'Ngôn ngữ']} />
                            <div className='flex items-center gap-2'>
                                {canAdd && <ButtonAddShortCut onShortcutTriggered={() => setOpenAdd(true)} />}
                            </div>
                        </div>
                        <div className='flex items-center py-2'>
                            <Input
                                placeholder={t('Tìm kiếm ngôn ngữ...')}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className='max-w-xs bg-white'
                            />
                        </div>
                        <div className='flex-1 overflow-hidden rounded-lg border bg-white shadow-sm flex flex-col'>
                            <div className='flex-1 overflow-auto'>
                                <DataTable columns={columns} data={paginatedItems || []} />
                            </div>
                            <div className='p-4 border-t'>
                                <CustomPagination
                                    page={page}
                                    pageSize={pageSize}
                                    totalItems={filteredItems.length}
                                    onPageChange={setPage}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}
