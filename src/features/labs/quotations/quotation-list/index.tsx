import { ArrowUpDown, CheckCircle, ChevronDown, Clock, Filter, List, RefreshCw, SlidersHorizontal, XIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import SearchInput from '~/components/customs/cus-search/cus-search'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { cn } from '~/utils/cns'

import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '~/config/query-client.config'
// import { usePermission } from '~/hooks/use-permissions'
import SuccessPopup from '~/components/customs/success-popup'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import DateFilterGroup from '../../_componetns/date-filter-group/date-filter-group'
import { LabNotificationSheet } from '../../_componetns/lab-notification'
import { returnApi } from '../../returns/return.api'
import QuotationAdd from '../quotation-add'
import { quotationApi } from '../quotation.api'
import QuotationEdit from '../quotations-edit'
import AdvancedSearchDialog, { AdvancedSearchParams } from './advanced-search-dialog'
import QuotationApproveDialog from './approve-dialog'
import { useColumnsQuotation } from './columns'
import QuotationHistoryDialog from './quotation-history-dialog'
import { QuotationSummaryRow } from './quotation-summary-row'
// import { Tabs, TabsList, TabsTrigger } from '~/shadcn/tabs'

export default function QuotationList() {
    const t = useTrans()
    const [open, setOpen] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [openView, setOpenView] = useState(false)
    const { openConfirm } = useDialogConfirmStore()
    // const { canAdd } = usePermission()

    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [customerId, setCustomerId] = useState<number | null>(null)

    const [searchParams, setSearchParams] = useSearchParams()

    const activeTab = searchParams.get('IsActived') ? Number(searchParams.get('IsActived')) : undefined
    const isDescending = searchParams.get('IsDescending') === null ? true : searchParams.get('IsDescending') === 'true'
    const searchTerm = searchParams.get('TelPhone') || ''

    const updateSearchParams = useCallback(
        (key: string, value: any) => {
            const newSearchParams = new URLSearchParams(searchParams)
            if (value === undefined || value === null || value === '') {
                newSearchParams.delete(key)
            } else {
                newSearchParams.set(key, String(value))
            }
            setSearchParams(newSearchParams)
        },
        [searchParams, setSearchParams]
    )

    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()
    const [openAdvancedSearch, setOpenAdvancedSearch] = useState(false)
    const [advancedSearchParams, setAdvancedSearchParams] = useState<AdvancedSearchParams>({})
    const [quickSearchValue, setQuickSearchValue] = useState('')

    const { data: items } = useQuery({
        queryKey: ['customer-quotation-api', activeTab, isDescending, searchTerm, startDate, endDate, advancedSearchParams],
        queryFn: () =>
            quotationApi.getAll({
                IsActived: activeTab,
                IsDescending: isDescending,
                TelPhone: searchTerm,
                startDate,
                endDate,
                ...advancedSearchParams
            })
    })

    console.log('items', items)

    const tabs = [
        {
            label: 'Tất cả',
            value: undefined,
            icon: List,
            color: 'text-gray-600',
            activeColor: 'text-gray-700',
            borderColor: 'border-gray-700',
            hoverColor: 'hover:bg-gray-50'
        },

        {
            label: 'Chờ duyệt',
            value: 0,
            icon: Clock,
            color: 'text-orange-600',
            activeColor: 'text-orange-700',
            borderColor: 'border-orange-700',
            hoverColor: 'hover:bg-orange-50'
        },
        {
            label: 'Đã duyệt',
            value: 1,
            icon: CheckCircle,
            color: 'text-green-600',
            activeColor: 'text-green-700',
            borderColor: 'border-green-700',
            hoverColor: 'hover:bg-green-50'
        },
        {
            label: 'Đã hủy',
            value: 2,
            icon: XIcon,
            color: 'text-red-600',
            activeColor: 'text-red-700',
            borderColor: 'border-red-700',
            hoverColor: 'hover:bg-red-50'
        }
    ]

    const handleEdit = (id: number, cusId: number) => {
        setSelectedId(id)
        setCustomerId(cusId)
        setOpen(true)
    }

    const handleView = (id: number, cusId: number) => {
        setSelectedId(id)
        setCustomerId(cusId)
        setOpenView(true)
    }

    const [openApprove, setOpenApprove] = useState(false)
    const [approveId, setApproveId] = useState<number | null>(null)
    const [targetStatus, setTargetStatus] = useState<number>(1)

    const [showSuccess, setShowSuccess] = useState(false)
    const [openHistory, setOpenHistory] = useState(false)
    const [historyId, setHistoryId] = useState<number | null>(null)

    const handleViewHistory = (id: number) => {
        setHistoryId(id)
        setOpenHistory(true)
    }

    const handleUpdateStatus = (item: { isActived: number; id: number }) => {
        if (item.isActived === 1) {
            setApproveId(item.id)
            setTargetStatus(item.isActived)
            setOpenApprove(true)
            return
        }

        openConfirm({
            title: t('Xác nhận'),
            actionText: t('Xác nhận'),
            cancelText: t('Hủy'),
            description: (
                <div>
                    {item.isActived === 2 && (
                        <p>
                            Bạn có chắc chắn muốn <strong className='text-destructive'>hủy</strong> đơn báo giá này?.
                        </p>
                    )}
                    {item.isActived === 0 && (
                        <p>
                            Bạn có chắc chắn muốn chuyển về<strong className='text-destructive'> chờ duyệt</strong> đơn báo giá
                            này?.
                        </p>
                    )}
                </div>
            ),

            onConfirm: () => {
                if (!item.id) return
                if (item.isActived === 2) {
                    deleteMutation.mutate(item.id)
                } else {
                    toggleActivationMutation.mutate({
                        data: {
                            isActived: item.isActived,
                            serviceQuotationDetailRequest: []
                        },
                        id: item.id
                    })
                }
            }
        })
    }

    // Approve Mutation
    const approveMutation = useMutation({
        mutationFn: (id: number) => quotationApi.approvedSampleQuotation(id),
        onSuccess: () => {
            // toastSuccess({ keyLang: config.success })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
            setShowSuccess(true)
        },
        onError: () => {
            // toastError({ keyLang: config.fail })
        }
    })

    const handlComfirm = () => { }

    const deleteMutation = useMutation({
        mutationFn: (id: number) => quotationApi.delete(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Hủy báo giá thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Hủy báo giá thất bại'
            })
        }
    })

    const toggleActivationMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => quotationApi.update(id, data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật báo giá thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Cập nhật báo giá thất bại'
            })
        }
    })

    const downloadDirect = async (id: number) => {
        const res = await quotationApi.downFileExcel(id, true)

        // Khi responseType: 'blob', res sẽ là Blob trực tiếp (do interceptor trả về response.data)
        if (!(res instanceof Blob)) {
            console.error('Lỗi: Response không phải là Blob', res)
            throw new Error('Dữ liệu trả về không đúng định dạng')
        }

        const blob = res
        const fileName = 'BaoGia.xlsx'
        const mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

        // Tạo Blob với MIME type đúng (nếu blob chưa có type)
        const finalBlob = blob.type ? blob : new Blob([blob], { type: mimeType })

        const url = URL.createObjectURL(finalBlob)

        const a = document.createElement('a')
        a.href = url
        a.download = fileName
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)

        URL.revokeObjectURL(url)
    }

    const handleDownLoadResult = async (quotationId: number, uploadFileId?: number) => {
        try {
            const res = await returnApi.downFileDetail(quotationId, uploadFileId)

            if (!(res instanceof Blob)) {
                console.error('Lỗi: Response không phải là Blob', res)
                return
            }

            const blob = res
            // Download as Word document
            const fileName = `KetQua_${quotationId}.docx`
            const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

            const finalBlob = blob.type ? blob : new Blob([blob], { type: mimeType })
            const url = URL.createObjectURL(finalBlob)

            const a = document.createElement('a')
            a.href = url
            a.download = fileName
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)

            toastSuccess({ keyLang: 'Tải xuống kết quả thành công' })
        } catch (error) {
            console.error('Download result error:', error)
            toastError({ keyLang: 'Tải xuống kết quả thất bại' })
        }
    }

    const columns = useColumnsQuotation({
        onEdit: handleEdit,
        onView: handleView,
        onUpdateStatus: handleUpdateStatus,
        onDownLoad: (val) => downloadDirect(val),
        onDownLoadResult: handleDownLoadResult,
        onViewHistory: handleViewHistory,
        activeTab
    })

    if (showSuccess) {
        return (
            <SuccessPopup
                open={true}
                onClose={() => {
                    setShowSuccess(false)
                    setOpen(false)
                }}
                title='Báo giá đã được duyệt thành công'
                description='Báo giá đã được chuyển tới giai đoạn tiếp theo.'
            />
        )
    }

    return (
        <div className='flex flex-col min-h-screen'>
            <LabNotificationSheet type='quotation' />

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
                    <DateFilterGroup
                        title='Phiếu báo giá'
                        onChange={(start, end) => {
                            setStartDate(start)
                            setEndDate(end)
                        }}
                    />

                    <QuotationSummaryRow startDate={startDate} endDate={endDate} />

                    <div className='flex flex-col md:flex-row items-center justify-between gap-4'>
                        <div className='flex items-center gap-1 w-full md:w-auto'>
                            {/* Mobile Filter Dropdown */}
                            <div className='md:hidden w-full'>
                                <CustomDropdownMenu>
                                    <CustomDropdownMenuTrigger asChild>
                                        <button className='flex items-center justify-between gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-white border-gray-200 hover:bg-gray-50 w-full'>
                                            <div className='flex items-center gap-2'>
                                                <Filter className='h-4 w-4' />
                                                <span className=''>
                                                    {tabs.find((t) => t.value === activeTab)?.label || 'Tất cả'}
                                                </span>
                                            </div>
                                            <ChevronDown className='h-3 w-3 opacity-50' />
                                        </button>
                                    </CustomDropdownMenuTrigger>
                                    <CustomDropdownMenuContent align='start' className='w-[calc(100vw-2rem)] md:w-[200px]'>
                                        {tabs.map((tab) => (
                                            <CustomDropdownMenuItem
                                                key={tab.label}
                                                onClick={() => updateSearchParams('IsActived', tab.value)}
                                                className={cn(
                                                    'flex items-center gap-2 cursor-pointer',
                                                    activeTab === tab.value && 'bg-blue-50 text-blue-700'
                                                )}
                                            >
                                                <tab.icon
                                                    className={cn(
                                                        'h-4 w-4',
                                                        activeTab === tab.value ? 'text-blue-600' : 'text-gray-500'
                                                    )}
                                                />
                                                {tab.label}
                                            </CustomDropdownMenuItem>
                                        ))}
                                    </CustomDropdownMenuContent>
                                </CustomDropdownMenu>
                            </div>

                            {/* Desktop Tabs */}
                            <div className='hidden md:block'>
                                <div className='flex gap-2 border-b border-gray-200'>
                                    {tabs.map((tab) => {
                                        const isActive = String(activeTab ?? 'all') === String(tab.value ?? 'all')
                                        return (
                                            <button
                                                key={tab.label}
                                                onClick={() => {
                                                    const newValue = tab.value === undefined ? undefined : Number(tab.value)
                                                    updateSearchParams('IsActived', newValue)
                                                }}
                                                className={cn(
                                                    'relative px-4 py-2 text-sm font-medium transition-colors',
                                                    'hover:text-purple-600',
                                                    'flex items-center gap-2',
                                                    isActive ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                                )}
                                            >
                                                <tab.icon className='h-4 w-4' />
                                                {tab.label}
                                                {isActive && (
                                                    <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                        <div className='flex items-center gap-2 w-full md:w-auto flex-wrap justify-end'>
                            {/* Quick Search */}
                            <SearchInput
                                value={quickSearchValue}
                                onChange={(val) => {
                                    setQuickSearchValue(val)
                                    updateSearchParams('TelPhone', val.trim())
                                }}
                                placeholder='Tìm nhanh theo SĐT...'
                                className='w-full md:w-60'
                            />

                            {/* Advanced Search Button */}
                            <button
                                onClick={() => setOpenAdvancedSearch(true)}
                                className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                            >
                                <SlidersHorizontal className='h-4 w-4' />
                                <span className='hidden sm:inline'>Nâng cao</span>
                            </button>

                            <button
                                onClick={() => updateSearchParams('IsDescending', !isDescending)}
                                className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                            >
                                <ArrowUpDown
                                    className={cn('h-4 w-4 transition-transform duration-200', !isDescending ? 'rotate-180' : '')}
                                />
                                <span className='hidden sm:inline'>{isDescending ? 'Giảm dần' : 'Tăng dần'}</span>
                            </button>

                            <button
                                onClick={async () => {
                                    await queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
                                    toastSuccess({ keyLang: 'Tải lại thành công' })
                                }}
                                className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                title='Tải lại dữ liệu'
                            >
                                <RefreshCw className='h-4 w-4' />
                                <span className='hidden sm:inline'>Tải lại</span>
                            </button>

                            <ButtonAddShortCut onShortcutTriggered={() => setOpen(true)} />
                        </div>
                    </div>

                    <DataTable columns={columns} data={items ?? []} />
                </div>
            </Main>
            <QuotationAdd
                open={open}
                setOpen={(val) => {
                    setOpen(val)
                    if (!val) setSelectedId(null)
                }}
                id={selectedId ?? undefined}
            />

            {/* <QuotationEdit
                idCustomer={customerId as number}
                selectedId={selectedId as number}
                open={openEdit}
                setOpen={setOpenEdit}
            /> */}

            {/* VIEW */}
            <QuotationEdit
                isView
                idCustomer={customerId as number}
                selectedId={selectedId as number}
                open={openView}
                setOpen={setOpenView}
            />

            <QuotationApproveDialog id={approveId} open={openApprove} setOpen={setOpenApprove} targetStatus={targetStatus} />
            <QuotationHistoryDialog open={openHistory} setOpen={setOpenHistory} quotationId={historyId} />
            <AdvancedSearchDialog
                open={openAdvancedSearch}
                setOpen={setOpenAdvancedSearch}
                onSearch={(params) => {
                    setAdvancedSearchParams(params)
                    if (params.startDate) setStartDate(params.startDate)
                    if (params.endDate) setEndDate(params.endDate)

                    // Update search params based on search type
                    if (params.searchType && params.searchValue) {
                        updateSearchParams(params.searchType, params.searchValue)
                    }

                    // Update TypeId
                    if (params.TypeId) {
                        updateSearchParams('TypeId', params.TypeId)
                    } else {
                        updateSearchParams('TypeId', undefined)
                    }
                }}
                initialParams={advancedSearchParams}
            />
        </div>
    )
}
