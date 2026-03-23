import { useQuery } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ArrowUpDown, RefreshCw } from 'lucide-react'
import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { returnApi } from '../return.api'
import { formatDate } from '~/utils/format'
import { getColumns, getWaitingColumns, type ReturnType } from './columns'
import { FileCheck } from 'lucide-react'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import { cn } from '~/utils/cns'
import ReturnEditNew from '../return-cud'
import DateFilterGroup from '../../_componetns/date-filter-group/date-filter-group'
import { ResultSummaryRow } from './return-summary-row'
import { useAuthStore } from '~/stores/auth.store'
import { LabNotificationSheet } from '../../_componetns/lab-notification'

export default function ReturnList() {
    const t = useTrans()
    const { info } = useAuthStore()
    const TAB_TYPES = {
        TRANSFER: 'transfer',
        RETURN: 'return'
    }

    // State for Edit Dialog
    const [openEdit, setOpenEdit] = useState(false)
    const [isView, setIsView] = useState(false)
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const [editMode, setEditMode] = useState<'create' | 'edit'>('create')
    const [isApprove, setIsApprove] = useState(false)

    // URL sync for tabs
    const location = useLocation()
    const isEmployeeRoute = location.pathname.includes('/labs/returns/testing-results')
    const isManagerRoute = location.pathname.includes('/labs/returns/approve-results')
    const isResultsFinalRoute = location.pathname.includes('/labs/returns/results-final')

    const [searchParams, setSearchParams] = useSearchParams()
    const urlTab = searchParams.get('tab')
    const [activeTab, setActiveTab] = useState(
        isEmployeeRoute || isManagerRoute || isResultsFinalRoute ? TAB_TYPES.RETURN : urlTab || TAB_TYPES.TRANSFER
    )
    const activeStatusFilter = searchParams.get('status') ? Number(searchParams.get('status')) : 6
    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()
    const isDescending = searchParams.get('IsDescending') !== 'false' // Default to true

    const updateTabInUrl = (newTab: string) => {
        const newSearchParams = new URLSearchParams(searchParams)
        newSearchParams.set('tab', newTab)
        setSearchParams(newSearchParams)
        setActiveTab(newTab)
    }

    const updateSearchParams = useCallback(
        (key: string, value: any) => {
            const newSearchParams = new URLSearchParams(searchParams)
            if (key === 'IsDescending') {
                newSearchParams.set(key, String(value))
            } else if (value === undefined || value === null || value === '') {
                newSearchParams.delete(key)
            } else {
                newSearchParams.set(key, String(value))
            }
            setSearchParams(newSearchParams)
        },
        [searchParams, setSearchParams]
    )

    // Fetch Waiting List Data
    const { data: waitingList } = useQuery({
        queryKey: ['quotation-waiting-return', activeStatusFilter, startDate, endDate],
        queryFn: () => returnApi.getAllQuotationByReturn(activeStatusFilter, startDate, endDate)
    })

    // Fetch Return List Data
    const { data: returnList } = useQuery({
        queryKey: [
            'sample-return-list',
            startDate,
            endDate,
            isDescending,
            info?.employeeCompanyDepartment?.[0]?.departmentId,
            info?.employeeId,
            isEmployeeRoute,
            isResultsFinalRoute,
            info?.empCode
        ],
        queryFn: () => {
            // If admin (erp.nimda) or Results Final route, don't pass any department/employee params (fetch all)
            if (info?.empCode === 'erp.nimda' || isResultsFinalRoute) {
                return returnApi.getAll(undefined, startDate, endDate, isDescending)
            }

            // If employee route, pass both DepartmentId and SrtdEmplPerformId
            if (isEmployeeRoute) {
                return returnApi.getAll(
                    undefined,
                    startDate,
                    endDate,
                    isDescending,
                    info?.employeeCompanyDepartment?.[0]?.departmentId,
                    info?.employeeId
                )
            }

            // Otherwise (manager route or default), pass only DepartmentId
            return returnApi.getAll(
                undefined,
                startDate,
                endDate,
                isDescending,
                info?.employeeCompanyDepartment?.[0]?.departmentId
            )
        }
    })

    console.log('returnList', returnList)

    // Map API response to ReturnType
    const returnData: ReturnType[] = (returnList || []).map((item) => ({
        id: item.id,
        code: `${item.srCode}`,
        quotationId: item.quotationId,
        isActived: item.isActived,
        dateInfo: item.srtCreatedAt ? formatDate(item.srtCreatedAt) : '',
        receivedDate: item.srReceivedDate ? formatDate(item.srReceivedDate) : '',
        returnDate: item.returnDate ? formatDate(item.returnDate) : '',
        version: item.srtVersion?.trim() || '',
        documentNo: item.srtDocumentNo || '',
        effectiveDate: item.srtEffectiveDate ? formatDate(item.srtEffectiveDate) : '',
        serviceQuotation: item.serviceQuotation || { id: 0, isActived: 0 },
        receiptFileId: item.receiptFileId || (item.serviceQuotation as any)?.receiptFileId,
        details: (item.sampleReturnDetails || []).map((detail, index) => ({
            stt: index + 1,
            sampleCode: detail.srdCode || '',
            indicator: '', // Không có trong return detail
            method: detail.srtdMethod || '',
            result: detail.srtdResultValue || '',
            unit: detail.srtdUnit || '',
            lod: detail.srtdLodValue || '',
            note: detail.srtdNote || '',
            qdId: detail.qdId || 0,

            servicesId: detail.servicesId,
            srtdUpdateDate: detail.srtdUpdateDate
        }))
    }))

    const handleCreate = (id: number) => {
        // Here id is the sample transfer id (waiting list item)
        setSelectedId(id)
        setEditMode('create')
        setOpenEdit(true)
        setIsApprove(false)
    }

    const handleEditReturn = (id: number) => {
        // Edit existing return slip (if any)
        setSelectedId(id)
        setEditMode('edit')
        setOpenEdit(true)
        setIsApprove(false)
    }

    const handleApprove = (id: number) => {
        setIsApprove(true)
        setSelectedId(id)
        setEditMode('edit')
        setOpenEdit(true)
        setIsView(false)
    }

    const handleView = (id: number) => {
        setIsView(true)
        setSelectedId(id)
        setEditMode('edit')
        setOpenEdit(true)
        setIsApprove(false)
    }

    const handleDownLoad = async (id: number, uploadFileId?: number) => {
        try {
            const res = await returnApi.downFile(id, uploadFileId)

            if (!(res instanceof Blob)) {
                console.error('Lỗi: Response không phải là Blob', res)
                return
            }

            const blob = res
            // Download as Word document
            const fileName = 'PhieuKetQua.docx'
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

            toastSuccess({ keyLang: 'Tải xuống thành công' })
        } catch (error) {
            console.error('Download error:', error)
            toastError({ keyLang: 'Tải xuống thất bại' })
        }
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

    const waitingColumns = getWaitingColumns(handleCreate)
    const returnColumns = getColumns(handleEditReturn, handleView, handleApprove, handleDownLoad, handleDownLoadResult)

    return (
        <div className='flex flex-col min-h-screen'>
            {/* dùng cho router testing-results */}
            {isEmployeeRoute && <>{<LabNotificationSheet type='testItems' isNotiEmp />}</>}

            {/* dùng cho router results-final */}
            {isResultsFinalRoute && <>{<LabNotificationSheet type='return' />}</>}
            {/* dùng cho router approve-results */}
            {isManagerRoute && <LabNotificationSheet type='return' />}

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
                    {isEmployeeRoute || isManagerRoute || isResultsFinalRoute ? (
                        <>
                            <div className='flex items-start justify-between gap-2 mb-4'>
                                <div className='flex-1'>
                                    <DateFilterGroup
                                        title={isResultsFinalRoute ? 'Phiếu kết quả' : 'Phiếu chuyển kết quả'}
                                        onChange={(start, end) => {
                                            setStartDate(start)
                                            setEndDate(end)
                                        }}
                                    />
                                </div>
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
                                    <span className='hidden sm:inline'>{isDescending ? 'Giảm dần ' : 'Tăng dần'}</span>
                                </button>
                                <button
                                    onClick={async () => {
                                        await queryClient.invalidateQueries({ queryKey: ['sample-return-list'] })
                                        toastSuccess({ keyLang: 'Tải lại thành công' })
                                    }}
                                    className='flex items-center gap-2 px-3 h-8 text-sm font-medium transition-colors rounded border bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                    title='Tải lại dữ liệu'
                                >
                                    <RefreshCw className='h-4 w-4' />
                                    <span className='hidden sm:inline'>Tải lại</span>
                                </button>
                            </div>
                            {(isManagerRoute || isResultsFinalRoute) && (
                                <div className='mb-4'>
                                    <ResultSummaryRow startDate={startDate} endDate={endDate} />
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            <DateFilterGroup
                                title='Phiếu chuyển kết quả'
                                onChange={(start, end) => {
                                    setStartDate(start)
                                    setEndDate(end)
                                }}
                            />

                            <div className='mb-4'>
                                <ResultSummaryRow startDate={startDate} endDate={endDate} />
                            </div>

                            <div className='w-full mb-0'>
                                <div className='flex items-center justify-between gap-4 mb-3'>
                                    <div className='flex gap-2'>
                                        <button
                                            onClick={() => updateTabInUrl(TAB_TYPES.TRANSFER)}
                                            className={cn(
                                                'relative py-2 px-4 text-sm font-medium transition-colors',
                                                'hover:text-purple-600',
                                                'flex items-center gap-2',
                                                activeTab === TAB_TYPES.TRANSFER
                                                    ? 'text-purple-600 bg-purple-100'
                                                    : 'text-gray-500'
                                            )}
                                        >
                                            <span className='h-4 w-4 flex items-center justify-center'>
                                                <span
                                                    className={cn(
                                                        'relative flex h-2 w-2',
                                                        activeTab === TAB_TYPES.TRANSFER && 'animate-pulse'
                                                    )}
                                                >
                                                    <span className='absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75'></span>
                                                    <span className='relative inline-flex rounded-full h-2 w-2 bg-purple-600'></span>
                                                </span>
                                            </span>
                                            Chờ tạo phiếu
                                            {activeTab === TAB_TYPES.TRANSFER && (
                                                <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                            )}
                                        </button>
                                        <button
                                            onClick={() => updateTabInUrl(TAB_TYPES.RETURN)}
                                            className={cn(
                                                'relative py-2 px-4 text-sm font-medium transition-colors',
                                                'hover:text-purple-600',
                                                'flex items-center gap-2',
                                                activeTab === TAB_TYPES.RETURN ? 'text-purple-600 bg-purple-100' : 'text-gray-500'
                                            )}
                                        >
                                            <FileCheck className='h-4 w-4' />
                                            Danh sách phiếu trả kết quả
                                            {activeTab === TAB_TYPES.RETURN && (
                                                <span className='absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600' />
                                            )}
                                        </button>
                                    </div>

                                    {activeTab === TAB_TYPES.TRANSFER && (
                                        <div className='flex items-center gap-2'>
                                            <button
                                                onClick={async () => {
                                                    await queryClient.invalidateQueries({
                                                        queryKey: ['quotation-waiting-return']
                                                    })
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

                                    {activeTab === TAB_TYPES.RETURN && (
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
                                                    await queryClient.invalidateQueries({ queryKey: ['sample-return-list'] })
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
                        </>
                    )}

                    {!isEmployeeRoute && activeTab === TAB_TYPES.TRANSFER && (
                        <>
                            <DataTable columns={waitingColumns} data={waitingList || []} getRowCanExpand={() => false} />
                        </>
                    )}

                    {(isEmployeeRoute || isManagerRoute || isResultsFinalRoute || activeTab === TAB_TYPES.RETURN) && (
                        <DataTable
                            columns={returnColumns}
                            data={returnData}
                            renderSubComponent={({ row }) => (
                                <ReturnEditNew
                                    inline
                                    open={true}
                                    setOpen={(val) => {
                                        if (!val) row.toggleExpanded(false)
                                    }}
                                    id={row.original.quotationId}
                                    mode='edit'
                                    onDownLoad={handleDownLoad}
                                />
                            )}
                            getRowCanExpand={() => true}
                        />
                    )}
                </div>
            </Main>

            {openEdit && (
                <ReturnEditNew
                    open={openEdit}
                    setOpen={(val) => {
                        setOpenEdit(val)
                        if (!val) {
                            setIsView(false)
                            setIsApprove(false)
                        }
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
