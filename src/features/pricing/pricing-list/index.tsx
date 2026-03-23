import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Breadcrumb } from '~/components/bread-crumb'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'

import { usePermission } from '~/hooks/use-permissions'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { mapIsActivedParam } from '~/utils/format'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { filterOptions } from '~/features/category/cate-company/mocks/filter-options'
import { customerServicesPricingApi } from '../cr-service-pricing.api'
import { createColumns } from './columns'
import {
    CustomAlertDialog,
    CustomAlertDialogAction,
    CustomAlertDialogCancel,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import LangText from '~/components/lang-text'
import { EyeIcon, Pencil, RefreshCw, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useSidebar } from '~/components/customs/cus-sidebar'

export function CusPricingList() {
    const t = useTrans()
    const { canAdd } = usePermission()
    const navigate = useNavigate()

    const [searchParams, setSearchParams] = useSearchParams()
    const isActivedParam = searchParams.get('isActived')

    const filterActive = isActivedParam ?? 'true'
    const setFilterActive = (value: string) => {
        searchParams.set('isActived', value)
        setSearchParams(searchParams)
    }

    const { data: items } = useQuery({
        queryKey: ['customer-service-pricing', filterActive],
        queryFn: () =>
            customerServicesPricingApi.getAll({
                isActived: mapIsActivedParam(filterActive)
            })
    })
    const { state: sidebarState } = useSidebar()
    const sidebarOffset = sidebarState === 'expanded' ? 128 : 24
    const [rowSelection, setRowSelection] = useState({})
    const queryClient = useQueryClient()
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<{ id: number; name: string; isActived: 1 | 0 } | null>(null)

    const toggleActivationMutation = useMutation({
        mutationFn: ({ id, isActived }: { id: number; isActived: 1 | 0 }) =>
            customerServicesPricingApi.toggleStatus(id, { isActived }),
        onSuccess: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastSuccess({
                keyLang: wasActive ? 'Vô hiệu hóa bảng giá thành công' : 'Kích hoạt lại bảng giá thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-service-pricing'] })
            setDeleteDialogOpen(false)
            setSelectedEmployee(null)
        },
        onError: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastError({
                keyLang: wasActive ? 'Vô hiệu hóa bảng giá thất bại' : 'Kích hoạt lại bảng giá thất bại'
            })
        }
    })

    const handleDelete = (id: number, name: string, isActived: 1 | 0) => {
        setSelectedEmployee({ id, name, isActived })
        setDeleteDialogOpen(true)
    }

    const confirmDelete = () => {
        if (selectedEmployee) {
            // Toggle status: 1 -> 2 (deactivate), 2 -> 1 (activate)
            const newStatus: 1 | 0 = selectedEmployee.isActived === 1 ? 0 : 1
            toggleActivationMutation.mutate({
                id: selectedEmployee.id,
                isActived: newStatus
            })
        }
    }

    const columns = createColumns()

    return (
        <div className='flex flex-col h-screen'>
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
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), 'Danh sách bảng giá']} />

                        <div className='flex items-center gap-2'>
                            <CustomFilterDropdown options={filterOptions} value={filterActive} onChange={setFilterActive} />
                            {canAdd && <ButtonAddShortCut onShortcutTriggered={() => navigate('/defines/pricing-catalog/add')} />}
                        </div>
                    </div>
                    <DataTable
                        columns={columns}
                        data={items || []}
                        meta={{
                            onDelete: handleDelete
                        }}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    />
                </div>
            </Main>

            {/* Floating Action Bar - Shows when rows are selected */}
            {Object.keys(rowSelection).length > 0 && (
                <div
                    className='fixed bottom-6 z-50 animate-in slide-in-from-bottom duration-300 -translate-x-1/2'
                    style={{
                        left: `calc(50% + ${sidebarOffset}px)`
                    }}
                >
                    <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl rounded-full px-4 py-2 flex items-center gap-3 whitespace-nowrap'>
                        {/* Close button */}
                        <button
                            onClick={() => setRowSelection({})}
                            className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors'
                            title='Đóng'
                        >
                            <X className='size-4' />
                        </button>

                        {/* Selection count */}
                        <div className='flex items-center gap-2'>
                            {Object.keys(rowSelection).length === 1 ? (
                                // Single selection - Show employee info
                                <>
                                    {(() => {
                                        const selectedIndex = Number(Object.keys(rowSelection)[0])
                                        const selectedEmployee = items?.[selectedIndex]
                                        return (
                                            <div className='flex items-center gap-2'>
                                                <span className='text-sm font-medium whitespace-nowrap'>
                                                    {selectedEmployee?.spName}
                                                </span>
                                            </div>
                                        )
                                    })()}
                                </>
                            ) : (
                                // Multiple selection
                                <div className='bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-sm font-medium'>
                                    {Object.keys(rowSelection).length}
                                </div>
                            )}
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                {Object.keys(rowSelection).length === 1 ? '' : 'chưa có thao tác'}
                            </span>
                        </div>

                        {/* Divider */}
                        <div className='h-6 w-px bg-gray-200 dark:bg-gray-700' />

                        {/* Actions */}
                        {Object.keys(rowSelection).length === 1 && (
                            <>
                                {(() => {
                                    const selectedIndex = Number(Object.keys(rowSelection)[0])
                                    const selectedEmployee = items?.[selectedIndex]
                                    return (
                                        <>
                                            <Link to={`/hrm/employee-view/${selectedEmployee?.id}`}>
                                                <button
                                                    className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                    title={t('ERP_COMMON_VIEW_DETAIL')}
                                                >
                                                    <EyeIcon className='size-4' />
                                                    <LangText langKey='ERP_COMMON_VIEW_DETAIL' />
                                                </button>
                                            </Link>
                                            <Link to={`/crm/customer-catalog/${selectedEmployee?.id}`}>
                                                <button
                                                    className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                    title={t('ERP_COMMON_MODIFY')}
                                                >
                                                    <Pencil className='size-4' />
                                                    <LangText langKey='ERP_COMMON_MODIFY' />
                                                </button>
                                            </Link>
                                            <button
                                                className={
                                                    selectedEmployee?.isActived === 2
                                                        ? 'p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                        : 'p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                }
                                                onClick={() => {
                                                    if (selectedEmployee) {
                                                        handleDelete(
                                                            selectedEmployee.id,
                                                            `${selectedEmployee?.spName ?? ''}`,
                                                            selectedEmployee.isActived == 1 ? 1 : 0
                                                        )
                                                    }
                                                }}
                                                title={
                                                    selectedEmployee?.isActived === 2
                                                        ? t('ERP_CR_ACTION_ACTIVE_AGAIN')
                                                        : t('ERP_DIA_DEACTIVATE_BTN')
                                                }
                                            >
                                                {selectedEmployee?.isActived === 2 ? (
                                                    <>
                                                        <RefreshCw className='size-4 text-green-600' />
                                                        <LangText langKey='ERP_CR_ACTION_ACTIVE_AGAIN' />
                                                    </>
                                                ) : (
                                                    <>
                                                        <Trash2 className='size-4 text-destructive' />
                                                        <LangText langKey='ERP_DIA_DEACTIVATE_BTN' />
                                                    </>
                                                )}
                                            </button>
                                        </>
                                    )
                                })()}
                            </>
                        )}
                    </div>
                </div>
            )}

            <CustomAlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>
                            {selectedEmployee?.isActived === 1
                                ? t('Xác nhận vô hiệu hóa bảng giá')
                                : t('Xác nhận kích hoạt bảng giá ')}
                        </CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            {selectedEmployee?.isActived === 0 ? (
                                <>
                                    <LangText langKey='Bạn có chắc chắn muốn kích hoạt' />{' '}
                                    <span className='font-semibold text-foreground'>{selectedEmployee?.name}</span>?{' '}
                                    <LangText langKey='Bảng giá sẽ hoạt động lại trong hệ thống' />
                                </>
                            ) : (
                                <>
                                    <LangText langKey='Bạn có chắc chắn muốn ngừng hoạt động' />{' '}
                                    <span className='font-semibold text-foreground'>{selectedEmployee?.name}</span>?
                                </>
                            )}
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_COMMON_CANCEL' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDelete}
                            className={
                                selectedEmployee?.isActived === 0
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-red-600 hover:bg-red-700 text-white'
                            }
                            disabled={toggleActivationMutation.isPending}
                        >
                            {toggleActivationMutation.isPending
                                ? selectedEmployee?.isActived === 0
                                    ? t('ERP_DIA_ACTIVATING_LOADING')
                                    : t('ERP_DIA_DEACTIVATING_LOADING')
                                : selectedEmployee?.isActived === 0
                                ? t('ERP_CR_ACTION_ACTIVE_AGAIN')
                                : t('ERP_DIA_DEACTIVATE_BTN')}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>
        </div>
    )
}
