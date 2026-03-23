import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowUpDown, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { transferApi } from '../transfer.api'
import { useColumnsReceiptActived, useColumnsTransfer } from './columns'

import { FileInput } from 'lucide-react'

import { cn } from '~/utils/cns'

import { queryClient } from '~/config/query-client.config'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import DateFilterGroup from '../../_componetns/date-filter-group/date-filter-group'
import { ACTIVE_STATUS_TRANSFER } from '../../_componetns/status-actived/status-transfers'
import { quotationApi } from '../../quotations/quotation.api'
import TransferEditNew from '../transfer-edit/index-new'
import { TransferSummaryRow } from './transfer-summary-row'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { useAuthStore } from '~/stores/auth.store'
import { LabNotificationSheet } from '../../_componetns/lab-notification'

export default function TransferList() {
    const t = useTrans()
    const { info } = useAuthStore()
    console.log('info', info)
    const TAB_TYPES = {
        WAITING: 'waiting',
        TRANSFER: 'transfer'
    }

    // State for Edit Dialog
    const [openEdit, setOpenEdit] = useState(false)
    const [isView, setIsView] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [editMode, setEditMode] = useState<'create' | 'edit'>('create')
    const [isApprove, setIsApprove] = useState(false) // Added state
    const { openConfirm } = useDialogConfirmStore()

    // URL sync for tabs
    const [searchParams, setSearchParams] = useSearchParams()
    const urlTab = searchParams.get('tab')
    const [activeTab, setActiveTab] = useState(urlTab || TAB_TYPES.WAITING)
    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()
    const isDescending = searchParams.get('IsDescending') !== 'false' // Default to true

    const updateTabInUrl = (newTab: string) => {
        const newSearchParams = new URLSearchParams(searchParams)
        newSearchParams.set('tab', newTab)
        setSearchParams(newSearchParams)
        setActiveTab(newTab)
    }

    // Update search params for sorting
    const updateSearchParams = (key: string, value: string | boolean) => {
        const newSearchParams = new URLSearchParams(searchParams)
        if (key === 'IsDescending') {
            newSearchParams.set(key, String(value))
        } else if (!value) {
            newSearchParams.delete(key)
        }
        setSearchParams(newSearchParams)
    }

    // Fetch Waiting List Data (Fixed to status 4)
    const { data: waitingList } = useQuery({
        queryKey: ['receipt-waiting-transfer', 4, startDate, endDate],
        queryFn: () => transferApi.getAllQuotationBySampleTransfer(4, startDate, endDate)
    })

    // Fetch Transfer List Data
    // Get departmentId from user info, only pass if user is not admin

    const { data: transferList } = useQuery({
        queryKey: ['sample-transfer-list', startDate, endDate, isDescending],
        queryFn: () => transferApi.getAll(startDate, endDate, undefined, isDescending)
    })
    console.log('transferList', transferList)

    const handleCreate = (id: number) => {
        // Here id is the sample receipt id (waiting list item)
        setSelectedId(id)
        setEditMode('create')
        setIsApprove(false) // Ensure isApprove is false for creation
        setOpenEdit(true)
    }

    const handleEditReturn = (id: number, isApprove = false) => {
        // Edit existing transfer slip (if any)
        setSelectedId(id)
        setEditMode('edit')
        setIsApprove(isApprove) // Set the state based on parameter
        setOpenEdit(true)
    }

    const handleUpdateStatus = (item: { id: number; isActived: number }) => {
        openConfirm({
            title:
                item.isActived === ACTIVE_STATUS_TRANSFER.PENDING ? t('Xác nhận phiếu chuyển mẫu') : t('Duyệt phiếu chuyển mẫu'),
            actionText: t('Xác nhận'),
            cancelText: t('Hủy'),
            description: (
                <div>
                    <p>
                        Bạn có chắc chắn muốn{' '}
                        <strong className='text-destructive'>
                            {item.isActived === ACTIVE_STATUS_TRANSFER.PENDING ? 'xác nhận' : 'duyệt'}
                        </strong>{' '}
                        phiếu chuyển mẫu này?. Sau khi xác nhận phiếu chuyển mẫu sẽ không thể thay đổi.
                    </p>
                </div>
            ),

            onConfirm: () => {
                if (item.isActived === ACTIVE_STATUS_TRANSFER.PENDING) {
                    updateActiveMutation.mutate({
                        data: item,
                        id: item.id
                    })
                } else {
                    approvedSampleTransferMutation.mutate(item.id)
                }
            }
        })
    }

    const updateActiveMutation = useMutation({
        mutationFn: (body: { id: number; data: any }) => quotationApi.update(body.id, body.data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Xác nhận phiếu chuyển mẫu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Xác nhận phiếu chuyển mẫu thất bại'
            })
        }
    })

    const deleteMutation = useMutation({
        mutationFn: (id: number) => transferApi.delete(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Xóa phiếu chuyển mẫu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Xóa phiếu chuyển mẫu thất bại'
            })
        }
    })

    const approvedSampleTransferMutation = useMutation({
        mutationFn: (id: number) => transferApi.approvedSampleTransfer(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Duyệt phiếu chuyển mẫu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
            // reset notification
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
        },
        onError: () => {
            toastError({
                keyLang: 'Duyệt phiếu chuyển mẫu thất bại'
            })
        }
    })

    const handleView = (id: number) => {
        setIsView(true)
        setSelectedId(id)
        setEditMode('edit')
        setIsApprove(false) // Ensure isApprove is false for viewing
        setOpenEdit(true)
    }

    const handleDelete = (id: number) => {
        openConfirm({
            title: t('Xác nhận xóa'),
            description: (
                <div>Bạn có chắc chắn muốn xóa phiếu chuyển này? Sau khi xác nhận phiếu chuyển mẫu sẽ không thể thay đổi.</div>
            ),

            onConfirm: () => deleteMutation.mutate(id)
        })
    }

    const downloadTransfer = async (id: number) => {
        try {
            const res = await transferApi.downFile(id, true)

            if (!(res instanceof Blob)) {
                console.error('Lỗi: Response không phải là Blob', res)
                return
            }

            const blob = res
            // Check if file name is available from headers or use default
            const fileName = 'PhieuChuyenMau.docx'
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
        } catch (error) {
            console.error('Download error:', error)
        }
    }

    const waitingColumns = useColumnsReceiptActived({
        onCreate: handleCreate
    })
    const transferColumns = useColumnsTransfer({
        onEdit: handleEditReturn,
        onUpdateStatus: handleUpdateStatus,
        handleView: handleView,
        handleDelete: handleDelete,
        onDownLoad: downloadTransfer
    })

    return (
        <div className='flex flex-col min-h-screen'>
            <LabNotificationSheet type='transfer' />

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
                <div className='space-y-6'>
                    <DateFilterGroup
                        title='Phiếu chuyển mẫu'
                        onChange={(start, end) => {
                            setStartDate(start)
                            setEndDate(end)
                        }}
                    />
                    <TransferSummaryRow endDate={endDate} startDate={startDate} />

                    <div className='w-full mb-0'>
                        <div className='flex items-center justify-between gap-4 mb-3'>
                            <div className='flex gap-2'>
                                <button
                                    onClick={() => updateTabInUrl(TAB_TYPES.WAITING)}
                                    className={cn(
                                        'relative px-3 py-2 text-sm font-medium transition-colors',
                                        'hover:text-purple-600',
                                        'flex items-center gap-2',
                                        activeTab === TAB_TYPES.WAITING ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                    )}
                                >
                                    <span className='h-4 w-4 flex items-center justify-center'>
                                        <span
                                            className={cn(
                                                'relative flex h-2 w-2',
                                                activeTab === TAB_TYPES.WAITING && 'animate-pulse'
                                            )}
                                        >
                                            <span className='absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75'></span>
                                            <span className='relative inline-flex rounded-full h-2 w-2 bg-purple-600'></span>
                                        </span>
                                    </span>
                                    Chờ tạo phiếu
                                    {activeTab === TAB_TYPES.WAITING && (
                                        <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                    )}
                                </button>
                                <button
                                    onClick={() => updateTabInUrl(TAB_TYPES.TRANSFER)}
                                    className={cn(
                                        'relative px-3 py-2 text-sm font-medium transition-colors',
                                        'hover:text-purple-600',
                                        'flex items-center gap-2',
                                        activeTab === TAB_TYPES.TRANSFER ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                    )}
                                >
                                    <FileInput className='h-4 w-4' />
                                    Danh sách phiếu chuyển
                                    {activeTab === TAB_TYPES.TRANSFER && (
                                        <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                    )}
                                </button>
                            </div>

                            {activeTab === TAB_TYPES.WAITING && (
                                <div className='flex items-center gap-2'>
                                    <button
                                        onClick={async () => {
                                            await queryClient.invalidateQueries({ queryKey: ['receipt-waiting-transfer'] })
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

                            {activeTab === TAB_TYPES.TRANSFER && (
                                <div className='flex items-center gap-2'>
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
                                            await queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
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

                    {activeTab === TAB_TYPES.WAITING && (
                        <DataTable columns={waitingColumns} data={waitingList || []} getRowCanExpand={() => false} />
                    )}

                    {activeTab === TAB_TYPES.TRANSFER && (
                        <DataTable columns={transferColumns} data={(transferList as any) || []} getRowCanExpand={() => false} />
                    )}
                </div>
            </Main>

            {openEdit && (
                <TransferEditNew
                    open={openEdit}
                    setOpen={(val) => {
                        setOpenEdit(val)
                        setIsView(false)
                    }}
                    id={selectedId}
                    mode={editMode}
                    isView={isView}
                    isApprove={isApprove}
                />
            )}
        </div>
    )
}
