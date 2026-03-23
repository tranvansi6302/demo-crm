import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
    ArrowDownAZ,
    ArrowUpAZ,
    Check,
    ChevronDown,
    EyeIcon,
    Pencil,
    RefreshCw,
    Search as SearchIcon,
    Trash2,
    X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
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
import { CustomPagination } from '~/components/customs/cus-pagination'
import { useSidebar } from '~/components/customs/cus-sidebar'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { Input } from '~/shadcn/input'
import { useAuthStore } from '~/stores/auth.store'

import { customerCatalogApi } from '../cr-customer-catalog.api'
import { columns } from './columns'
import LangText from '~/components/lang-text'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import { mapIsActivedParamContract } from '~/utils/format'
import CustomerCatalogSummary from './cr-customer-catalog-summary'

export default function CustomerCatalogList() {
    const t = useTrans()
    const { info } = useAuthStore()
    const [searchParams, setSearchParams] = useSearchParams()

    const page = Number(searchParams.get('page')) || 1
    const pageSize = Number(searchParams.get('pageSize')) || 50
    const keywordParam = searchParams.get('keyword') || ''
    const isDescendingParam = searchParams.get('isDescending') === 'true'
    const navigate = useNavigate()

    const isActivedParam = searchParams.get('isActived')
    const filterActive = isActivedParam ?? 'true'

    const [keyword, setKeyword] = useState(keywordParam)
    const [rowSelection, setRowSelection] = useState({})
    const { state: sidebarState } = useSidebar()

    // Calculate sidebar offset for floating action bar
    // Sidebar: expanded = 256px (16rem), collapsed = 48px (3rem)
    const sidebarOffset = sidebarState === 'expanded' ? 128 : 24 // Half of sidebar width

    // Sync local keyword state with URL param
    useEffect(() => {
        setKeyword(keywordParam)
    }, [keywordParam])

    // Debounce search update
    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword !== keywordParam) {
                setSearchParams((prev) => {
                    if (keyword) {
                        prev.set('keyword', keyword)
                    } else {
                        prev.delete('keyword')
                    }
                    prev.set('page', '1') // Reset to page 1 on search
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    const { data: customerCataog, isLoading } = useQuery({
        queryKey: ['customer-catalog', page, pageSize, keywordParam, isDescendingParam, filterActive],
        queryFn: () =>
            customerCatalogApi.getAll({
                isActived: mapIsActivedParamContract(filterActive),
                pageNumber: page,
                pageSize: pageSize,
                search: keywordParam,
                isDescending: isDescendingParam
                // empRoleId: positionIdParam ? Number(positionIdParam) : undefined,
                // degreeId: degreeIdParam ? Number(degreeIdParam) : undefined
            }),
        enabled: !!info?.companyId
    })

    const queryClient = useQueryClient()
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<{ id: number; name: string; isActived: 1 | 2 } | null>(null)

    const toggleActivationMutation = useMutation({
        mutationFn: ({ id, isActived }: { id: number; isActived: 1 | 2 }) => customerCatalogApi.toggleStatus(id, { isActived }),
        onSuccess: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastSuccess({
                keyLang: wasActive ? 'Vô hiệu hóa khách hàng thành công' : 'Kích hoạt lại khách hàng thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-catalog'] })
            queryClient.invalidateQueries({ queryKey: ['get-report-customer-total'] })
            setDeleteDialogOpen(false)
            setSelectedEmployee(null)
        },
        onError: () => {
            const wasActive = selectedEmployee?.isActived === 1
            toastError({
                keyLang: wasActive ? 'Vô hiệu hóa khách hàng thất bại' : 'Kích hoạt lại khách hàng thất bại'
            })
        }
    })

    const handleDelete = (id: number, name: string, isActived: 1 | 2) => {
        setSelectedEmployee({ id, name, isActived })
        setDeleteDialogOpen(true)
    }

    const confirmDelete = () => {
        if (selectedEmployee) {
            // Toggle status: 1 -> 2 (deactivate), 2 -> 1 (activate)
            const newStatus: 1 | 2 = selectedEmployee.isActived === 1 ? 2 : 1
            toggleActivationMutation.mutate({
                id: selectedEmployee.id,
                isActived: newStatus
            })
        }
    }

    const handlePageChange = (newPage: number) => {
        setSearchParams((prev) => {
            prev.set('page', String(newPage))
            return prev
        })
    }

    const handleFilterChange = (key: string, value?: string) => {
        setSearchParams((prev) => {
            if (value) {
                prev.set(key, value)
            } else {
                prev.delete(key)
            }
            prev.set('page', '1')
            return prev
        })
    }

    const toggleSort = () => {
        setSearchParams((prev) => {
            prev.set('isDescending', String(!isDescendingParam))
            return prev
        })
    }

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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_CR_CUS_TB_LIST')]} />

                        <ButtonAddShortCut onShortcutTriggered={() => navigate('/crm/customer-catalog-add')} />
                    </div>

                    {/* Section Thống kê Khách hàng */}
                    <CustomerCatalogSummary />

                    {/* Dashboard Overview - Single Row */}
                    {/* <div className='grid grid-cols-5 gap-2'>
                        <CustomCard className='p-3 flex flex-col '>
                            <div className='text-sm text-blue-600 dark:text-blue-400 mb-2 flex items-center justify-between'>
                                <span>Tổng khách hàng</span>
                                <Users className='size-3.5' />
                            </div>
                            <div className='flex items-center justify-center flex-1'>
                                <div className='text-5xl font-bold text-blue-700 dark:text-blue-300'>
                                    {allCustomerData?.totalItems || 0}
                                </div>
                            </div>
                        </CustomCard>

                        <CustomCard className='p-3 flex flex-col'>
                            <div className='text-sm text-green-600 dark:text-green-400 mb-2 flex items-center justify-between'>
                                <span>Đang làm việc</span>
                                <div className='size-2 bg-green-500 rounded-full' />
                            </div>
                            <div className='flex items-center justify-center flex-1'>
                                <div className='text-5xl font-bold text-green-700 dark:text-green-300'>
                                    {allCustomerData?.items?.filter((e: any) => e.isActived === 1).length || 0}
                                </div>
                            </div>
                        </CustomCard>

                        <CustomCard className='p-3'>
                            <div className='text-sm text-muted-foreground mb-2'>Vai trò</div>
                            <CustomPieChart
                                size={110}
                                data={
                                    positionChartData.length > 0
                                        ? positionChartData
                                        : [{ name: 'Trống', value: 1, color: '#e5e7eb' }]
                                }
                                totalLabel={positionChartData.length}
                            />
                        </CustomCard>

                        <CustomCard className='p-3'>
                            <div className='text-sm text-muted-foreground mb-2'>Ngành đào tạo</div>
                            <CustomPieChart
                                size={110}
                                data={
                                    trainingMajorChartData.length > 0
                                        ? trainingMajorChartData
                                        : [{ name: 'Trống', value: 1, color: '#e5e7eb' }]
                                }
                                totalLabel={trainingMajorChartData.length}
                            />
                        </CustomCard>

                        <CustomCard className='p-3'>
                            <div className='text-sm text-muted-foreground mb-2'>Bằng cấp</div>
                            <CustomPieChart
                                size={110}
                                data={
                                    degreeChartData.length > 0 ? degreeChartData : [{ name: 'Trống', value: 1, color: '#e5e7eb' }]
                                }
                                totalLabel={degreeChartData.length}
                            />
                        </CustomCard>
                    </div> */}

                    <DataTable
                        isLoading={isLoading}
                        columns={columns}
                        data={customerCataog?.items || []}
                        meta={{
                            onDelete: handleDelete
                        }}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    >
                        {/* Filters and Search Row */}
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-center gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                <div className='relative w-full max-w-xs'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder={t('ERP_CR_CUS_TB_SEARCH')}
                                        className='pl-9 bg-white h-8 rounded'
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div>

                                {/* Status Filter */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className='flex items-center gap-2 px-3 h-8 bg-white dark:bg-[#1E1E1E] border border-input rounded text-sm hover:bg-accent hover:text-accent-foreground min-w-[140px]'>
                                            <svg
                                                className='h-4 w-4 text-muted-foreground'
                                                fill='none'
                                                stroke='currentColor'
                                                viewBox='0 0 24 24'
                                            >
                                                <path
                                                    strokeLinecap='round'
                                                    strokeLinejoin='round'
                                                    strokeWidth={2}
                                                    d='M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z'
                                                />
                                            </svg>
                                            <span className='flex-1 text-left truncate'>
                                                {isActivedParam === 'true'
                                                    ? t('ERP_COMMON_ACTIVE')
                                                    : isActivedParam === 'false'
                                                    ? t('ERP_COMMON_INACTIVE')
                                                    : t('ERP_COMMON_STATUS')}
                                            </span>
                                            <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align='start' className='w-48'>
                                        <DropdownMenuItem onClick={() => handleFilterChange('isActived', 'all')}>
                                            <LangText langKey='ERP_CR_ACTION_ALL_STATUS' />
                                            {!searchParams.get('isActived') ||
                                                (isActivedParam === 'all' && <Check className='ml-auto h-4 w-4' />)}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleFilterChange('isActived', 'true')}>
                                            <LangText langKey='ERP_COMMON_ACTIVE' />
                                            {isActivedParam === 'true' && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleFilterChange('isActived', 'false')}>
                                            <LangText langKey='ERP_COMMON_INACTIVE' />

                                            {isActivedParam === 'false' && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Clear All Filters Button - Show when any filter is active (excluding default isActived=1) */}
                                {(isActivedParam || keyword) && (
                                    <CustomButton
                                        mode='soft'
                                        size='sm'
                                        color='error'
                                        onClick={() => {
                                            setKeyword('')
                                            setSearchParams({}) // R
                                        }}
                                        className='gap-2'
                                    >
                                        <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M6 18L18 6M6 6l12 12'
                                            />
                                        </svg>
                                        <LangText langKey='ERP_CR_COMMON_CLEAR_FILTER' />
                                    </CustomButton>
                                )}
                                {/* Sort Button */}
                            </div>
                            <CustomButton
                                mode='soft'
                                size='sm'
                                onClick={toggleSort}
                                className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input hover:bg-accent text-foreground'
                                title={isDescendingParam ? 'Sắp xếp cũ nhất' : 'Sắp xếp mới nhất'}
                            >
                                {isDescendingParam ? (
                                    <>
                                        <ArrowDownAZ className='h-4 w-4' />
                                        <span className='hidden sm:inline'>
                                            <LangText langKey='ERP_CR_COMMON_SHOW_NEWEST' />
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <ArrowUpAZ className='h-4 w-4' />
                                        <span className='hidden sm:inline'>
                                            <LangText langKey='ERP_CR_COMMON_SHOW_OLDEST' />
                                        </span>
                                    </>
                                )}
                            </CustomButton>
                        </div>
                    </DataTable>

                    {/* Pagination */}
                    <div className='w-full mt-4 flex justify-end  items-center gap-2 flex-nowrap'>
                        <div className='flex items-center gap-1.5 shrink-0'>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                <LangText langKey='ERP_CR_COMMON_SHOW' />
                            </span>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className='flex items-center gap-1 px-2 py-1 bg-white dark:bg-[#1E1E1E] border border-input rounded-md text-sm hover:bg-accent hover:text-accent-foreground min-w-[60px] justify-between'>
                                        <span>{pageSize}</span>
                                        <ChevronDown className='h-3 w-3 opacity-50' />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='end'>
                                    {[5, 10, 15, 20, 25, 30].map((size) => (
                                        <DropdownMenuItem
                                            key={size}
                                            onClick={() => {
                                                setSearchParams((prev) => {
                                                    prev.set('pageSize', String(size))
                                                    prev.set('page', '1') // Reset to page 1 when changing page size
                                                    return prev
                                                })
                                            }}
                                        >
                                            {size}
                                            {pageSize === size && <Check className='ml-auto h-4 w-4' />}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                / <LangText langKey='ERP_CR_COMMON_PAGE' />
                            </span>
                        </div>
                        <CustomPagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={customerCataog?.totalItems || 0}
                            onPageChange={handlePageChange}
                        />
                    </div>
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
                                        const selectedEmployee = customerCataog?.items[selectedIndex]
                                        return (
                                            <div className='flex items-center gap-2'>
                                                <span className='text-sm font-medium whitespace-nowrap'>
                                                    {selectedEmployee?.firstName} {selectedEmployee?.lastName}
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
                                    const selectedEmployee = customerCataog?.items[selectedIndex]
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
                                                            `${selectedEmployee.firstName} ${selectedEmployee.lastName ?? ''}`,
                                                            selectedEmployee.isActived == 1 ? 1 : 2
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
                            {selectedEmployee?.isActived === 2
                                ? t('ERP_DIA_CONFIRM_REACTIVE_TITLE')
                                : t('ERP_DIA_CONFIRM_DEACTIVATE_TITLE')}
                        </CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            {selectedEmployee?.isActived === 2 ? (
                                <>
                                    <LangText langKey='ERP_DIA_CONFIRM_REACTIVE_CONTENT' />{' '}
                                    <span className='font-semibold text-foreground'>{selectedEmployee?.name}</span>?{' '}
                                    <LangText langKey='ERP_DIA_CONFIRM_REACTIVE_NOTE' />
                                </>
                            ) : (
                                <>
                                    <LangText langKey='ERP_DIA_CONFIRM_STOP_WORKING' />{' '}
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
                                selectedEmployee?.isActived === 2
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-red-600 hover:bg-red-700 text-white'
                            }
                            disabled={toggleActivationMutation.isPending}
                        >
                            {toggleActivationMutation.isPending
                                ? selectedEmployee?.isActived === 2
                                    ? t('ERP_DIA_ACTIVATING_LOADING')
                                    : t('ERP_DIA_DEACTIVATING_LOADING')
                                : selectedEmployee?.isActived === 2
                                ? t('ERP_CR_ACTION_ACTIVE_AGAIN')
                                : t('ERP_DIA_DEACTIVATE_BTN')}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>
        </div>
    )
}
