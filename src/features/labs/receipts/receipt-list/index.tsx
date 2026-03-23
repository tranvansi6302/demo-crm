import { ArrowUpDown, FilePlus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'

import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '~/config/query-client.config'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import DateFilterGroup from '../../_componetns/date-filter-group/date-filter-group'
import { QUOTATION_STATUS } from '../../_componetns/status-actived/status-receipt'
import QuotationListActived from '../list-quotation-actived'
import ReceiptEdit from '../receipt-edit'
import { receiptApi } from '../receipt.api'
import { SampleDetailsTable, useColumnsReceipt } from './columns'
import { SampleReceiptSummaryRow } from './receipt-summary-row'

import SearchInput from '~/components/customs/cus-search/cus-search'
import { cn } from '~/utils/cns'
import { LabNotificationSheet } from '../../_componetns/lab-notification'

export default function ReceiptList() {
    const t = useTrans()

    const TAB_TYPES = {
        QUOTATION: 'quotation',
        RECEIPT: 'receipt'
    }

    // State quản lý edit dialog
    const [openEdit, setOpenEdit] = useState(false)
    const [openView, setOpenView] = useState(false)
    const [isApprove, setIsApprove] = useState(false)
    const [customerId, setCustomerId] = useState<number>()
    const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null)
    const { openConfirm } = useDialogConfirmStore()

    const [searchParams, setSearchParams] = useSearchParams()

    // Get active tab from URL or default to QUOTATION
    const urlTab = searchParams.get('tab')
    const [activeTab, setActiveTab] = useState(urlTab || TAB_TYPES.QUOTATION)

    // Update URL when tab changes
    const updateTabInUrl = (newTab: string) => {
        const newSearchParams = new URLSearchParams(searchParams)
        newSearchParams.set('tab', newTab)
        setSearchParams(newSearchParams)
        setActiveTab(newTab)
    }

    // Callback xử lý khi click nút sửa
    const handleEdit = (id: number, idCus: number) => {
        setSelectedReceiptId(id)
        setCustomerId(idCus)
        setOpenEdit(true)
        setOpenView(false)
        setIsApprove(false)
    }

    // Callback xử lý khi click nút xem
    const handleView = (id: number, idCus: number) => {
        setSelectedReceiptId(id)
        setCustomerId(idCus)
        setOpenView(true)
        setOpenEdit(true)
        setIsApprove(false)
    }

    // Callback xử lý khi click nút duyệt
    const handleApprove = (id: number, idCus: number) => {
        setSelectedReceiptId(id)
        setCustomerId(idCus)
        setOpenEdit(true)
        setOpenView(false)
        setIsApprove(true)
    }

    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()
    const searchTerm = searchParams.get('SampleCode') || ''
    const isDescending = searchParams.get('IsDescending') === 'true'

    // Update search params and switch to receipt tab if searching
    const updateSearchParams = (key: string, value: string | boolean) => {
        const newSearchParams = new URLSearchParams(searchParams)

        if (key === 'SampleCode' && value) {
            // If searching, switch to receipt tab
            if (!searchParams.get('tab') || searchParams.get('tab') !== TAB_TYPES.RECEIPT) {
                newSearchParams.set('tab', TAB_TYPES.RECEIPT)
                setActiveTab(TAB_TYPES.RECEIPT)
            }
            newSearchParams.set(key, String(value))
        } else if (key === 'IsDescending') {
            newSearchParams.set(key, String(value))
        } else if (!value) {
            newSearchParams.delete(key)
        }

        setSearchParams(newSearchParams)
    }

    const { data: items } = useQuery({
        queryKey: ['receipt-get-all', startDate, endDate, searchTerm.trim(), isDescending],
        queryFn: () => receiptApi.getAll(startDate, endDate, searchTerm.trim(), isDescending, 0)
    })

    console.log('items', items)

    const handleUpdateStatus = (item: { isActived: number; id: number }) => {
        if (item.isActived === 1) {
            approvedSampleReceiptMutation.mutate(item.id)
            return
        }

        openConfirm({
            title: item.isActived === QUOTATION_STATUS.SAMPLE_CONFIRMED ? t('Xác nhận phiếu nhận mẫu') : t('Cập nhật phiếu nhận'),
            actionText: t('Xác nhận'),
            cancelText: t('Hủy'),
            description: (
                <div>
                    <p>
                        Bạn có chắc chắn muốn chuyển về trạng thái{' '}
                        <strong className='text-destructive'>
                            {item.isActived === QUOTATION_STATUS.SAMPLE_CONFIRMED ? 'chờ duyệt' : 'hủy'}
                        </strong>{' '}
                        phiếu nhận mẫu này?.
                    </p>
                </div>
            ),

            onConfirm: () => {
                updateActiveMutation.mutate({
                    data: {
                        isActived: item.isActived
                    },
                    id: item.id
                })
            }
        })
    }

    const approvedSampleReceiptMutation = useMutation({
        mutationFn: (id: number) => receiptApi.approvedSampleReceipt(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Duyệt phiếu nhận mẫu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Duyệt phiếu nhận mẫu thất bại'
            })
        }
    })

    const updateActiveMutation = useMutation({
        mutationFn: (body: { id: number; data: any }) => receiptApi.updateActive(body),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật nhận mẫu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Cập nhật nhận mẫu thất bại'
            })
        }
    })

    const downloadDirect = async (id: number, uploadFileId: number) => {
        const res = await receiptApi.downFile(id, uploadFileId, true)

        // Khi responseType: 'blob', res sẽ là Blob trực tiếp (do interceptor trả về response.data)
        if (!(res instanceof Blob)) {
            console.error('Lỗi: Response không phải là Blob', res)
            throw new Error('Dữ liệu trả về không đúng định dạng')
        }

        const blob = res
        const fileName = 'HDtemplate.docx'
        const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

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

    const columns = useColumnsReceipt({
        onEdit: handleEdit,
        onUpdateStatus: handleUpdateStatus,
        onView: handleView,
        onApprove: handleApprove,
        onDownLoad: downloadDirect
    })

    return (
        <div className='flex flex-col min-h-screen'>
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
                        title='Phiếu nhận mẫu'
                        onChange={(start, end) => {
                            setStartDate(start)
                            setEndDate(end)
                        }}
                    />

                    <SampleReceiptSummaryRow startDate={startDate} endDate={endDate} />

                    <div className='w-full mb-0'>
                        <div className='flex items-center justify-between gap-4 mb-3'>
                            <div className='flex gap-2'>
                                <button
                                    onClick={() => updateTabInUrl(TAB_TYPES.QUOTATION)}
                                    className={cn(
                                        'relative py-2 px-4 text-sm font-medium transition-colors',
                                        'hover:text-purple-600',
                                        'flex items-center gap-2',
                                        activeTab === TAB_TYPES.QUOTATION ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                    )}
                                >
                                    <span className='h-4 w-4 flex items-center justify-center'>
                                        <span
                                            className={cn(
                                                'relative flex h-2 w-2',
                                                activeTab === TAB_TYPES.QUOTATION && 'animate-pulse'
                                            )}
                                        >
                                            <span className='absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75'></span>
                                            <span className='relative inline-flex rounded-full h-2 w-2 bg-purple-600'></span>
                                        </span>
                                    </span>
                                    Chờ tạo phiếu
                                    {activeTab === TAB_TYPES.QUOTATION && (
                                        <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                    )}
                                </button>
                                <button
                                    onClick={() => updateTabInUrl(TAB_TYPES.RECEIPT)}
                                    className={cn(
                                        'relative py-2 px-4 text-sm font-medium transition-colors',
                                        'hover:text-purple-600',
                                        'flex items-center gap-2',
                                        activeTab === TAB_TYPES.RECEIPT ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                    )}
                                >
                                    <FilePlus className='h-4 w-4' />
                                    Danh sách phiếu nhận mẫu
                                    {activeTab === TAB_TYPES.RECEIPT && (
                                        <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                    )}
                                </button>
                            </div>

                            {activeTab === TAB_TYPES.QUOTATION && (
                                <div className='flex items-center gap-2'>
                                    <button
                                        onClick={async () => {
                                            await queryClient.invalidateQueries({ queryKey: ['customer-quotation-api-actived'] })
                                            toastSuccess({ keyLang: 'Tải lại thành công' })
                                        }}
                                        className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                        title='Tải lại dữ liệu'
                                    >
                                        <RefreshCw className='h-4 w-4' />
                                        <span className='hidden sm:inline'>Tải lại</span>
                                    </button>
                                </div>
                            )}

                            {activeTab === TAB_TYPES.RECEIPT && (
                                <div className='flex items-center gap-2'>
                                    <SearchInput
                                        value={searchTerm}
                                        onChange={(val) => updateSearchParams('SampleCode', val)}
                                        placeholder='Tìm kiếm theo số/code, số báo giá...'
                                        className='w-80'
                                    />
                                    <button
                                        onClick={() => updateSearchParams('IsDescending', !isDescending)}
                                        className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                    >
                                        <ArrowUpDown
                                            className={cn(
                                                'h-4 w-4 transition-transform duration-200',
                                                !isDescending ? 'rotate-180' : ''
                                            )}
                                        />
                                        <span className='hidden sm:inline'>{isDescending ? 'Giảm dần' : 'Tăng dần'}</span>
                                    </button>
                                    <button
                                        onClick={async () => {
                                            await queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
                                            toastSuccess({ keyLang: 'Tải lại thành công' })
                                        }}
                                        className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                        title='Tải lại dữ liệu'
                                    >
                                        <RefreshCw className='h-4 w-4' />
                                        <span className='hidden sm:inline'>Tải lại</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {activeTab === TAB_TYPES.QUOTATION && (
                        <div className='animate-in fade-in duration-300'>
                            <QuotationListActived startDate={startDate} endDate={endDate} />
                        </div>
                    )}

                    {activeTab === TAB_TYPES.RECEIPT && (
                        <div className=''>
                            <DataTable
                                columns={columns}
                                data={items ?? []}
                                renderSubComponent={({ row }) => (
                                    <SampleDetailsTable
                                        isView
                                        samples={row.original.sampleReciveDetails.map((s) => ({
                                            ...s,
                                            srdProductionPlace: s.srdProductionPlace || row.original.srProductionPlace || '',
                                            srdRegulationCompare: s.srdRegulationCompare || row.original.srRegulationCompare || ''
                                        }))}
                                        onClose={() => row.toggleExpanded(false)}
                                        hideActions={true}
                                        hideProductionPlace={
                                            Number(
                                                row.original.receiptFileId ||
                                                    (row.original.serviceQuotation as any)?.receiptFileId
                                            ) === 6
                                        }
                                        hideRegulationCompare={
                                            Number(
                                                row.original.receiptFileId ||
                                                    (row.original.serviceQuotation as any)?.receiptFileId
                                            ) === 5
                                        }
                                    />
                                )}
                                getRowCanExpand={() => true}
                            />
                        </div>
                    )}
                </div>
            </Main>

            {openEdit && (
                <ReceiptEdit
                    isView={openView}
                    isApprove={isApprove}
                    open={openEdit}
                    setOpen={(val) => {
                        setOpenEdit(val)
                        if (!val) {
                            setOpenView(false)
                            setIsApprove(false)
                        }
                    }}
                    receiptId={selectedReceiptId as number}
                    customerId={customerId as number}
                />
            )}

            <LabNotificationSheet type='receipt' />
        </div>
    )
}
