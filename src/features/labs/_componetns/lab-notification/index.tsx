import { X, Bell } from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '~/utils/cns'
import { useAuthStore } from '~/stores/auth.store'
import { useQuery } from '@tanstack/react-query'
import { processStatisticApi } from '~/features/process-statistic/process-statistic.api'

interface Props {
    type: WorkflowType
    onViewDetail?: () => void

    // for employee
    isNotiEmp?: boolean
}

const WORKFLOW_GROUP = {
    receipt: {
        pendingKey: 'pendingSampleReceipts',
        waitKey: 'waitSampleReceipts',
        pendingLabel: 'phiếu nhận mẫu cần xử lý',
        waitLabel: 'phiếu chờ tạo mẫu'
    },
    transfer: {
        pendingKey: 'pendingSampleTransfers',
        waitKey: 'waitSampleTransfers',
        pendingLabel: 'phiếu chuyển mẫu cần xử lý',
        waitLabel: 'phiếu chờ tạo'
    },
    return: {
        pendingKey: 'pendingSampleReturns',
        waitKey: 'waitSampleReturns',
        pendingLabel: 'phiếu duyệt kết quả cần xử lý',
        waitLabel: 'phiếu chờ chuyển kết quả'
    },
    quotation: {
        waitKey: 'pendingSampleQuotations',
        waitLabel: 'phiếu báo giá đang xử lý',
        pendingKey: 'pendingSampleReturns',
        pendingLabel: 'phiếu duyệt kết quả cần xử lý'
    },
    testItems: {
        pendingKey: 'pendingTestItems',
        pendingLabel: 'chỉ tiêu chờ phân công'
    }
} as const

type WorkflowType = keyof typeof WORKFLOW_GROUP

// mock data
// const managerData = {
//     pendingSampleQuotations: 3,
//     pendingSampleReceipts: 5,
//     pendingSampleTransfers: 2,
//     pendingSampleReturns: 4,
//     pendingTestItems: 7,

//     waitSampleReceipts: 6,
//     waitSampleReturns: 1,
//     waitSampleTransfers: 3
// }
// const isManagerSuccess = true
// const isPerformerSuccess = true

// const performerData = {
//     pendingTestItems: 10
// }

export function LabNotificationSheet({ type, onViewDetail, isNotiEmp }: Props) {
    const [isVisible, setIsVisible] = useState(false)
    const [isClosing, setIsClosing] = useState(false)
    const { info } = useAuthStore() // Giả định store auth của bạn

    // 1. API cho Manager (Lấy tổng quát)
    const { data: managerData, isSuccess: isManagerSuccess } = useQuery({
        queryKey: ['getReport-pending-workflow-counts'],
        queryFn: () => {
            const now = new Date()
            const startDate = new Date(now).setHours(0, 0, 0, 0)
            const endDate = new Date(now).setHours(23, 59, 59, 999)
            return processStatisticApi.GetReportPendingWorkflowCounts({
                startDate: Math.floor(startDate / 1000),
                endDate: Math.floor(endDate / 1000)
            })
        },
        enabled: !!info?.employeeId && !isNotiEmp,
        refetchInterval: 300000
    })

    // 2. API cho Employee (Lấy theo performer)
    const { data: performerData, isSuccess: isPerformerSuccess } = useQuery({
        queryKey: ['pending-test-items-by-performer', info?.employeeId],
        queryFn: () => {
            const now = new Date()
            const startDate = new Date(now).setHours(0, 0, 0, 0)
            const endDate = new Date(now).setHours(23, 59, 59, 999)
            return processStatisticApi.GetPendingTestItemsByPerformer({
                employeeId: info?.employeeId,
                startDate: Math.floor(startDate / 1000),
                endDate: Math.floor(endDate / 1000)
            })
        },
        enabled: !!info?.employeeId && !!isNotiEmp,
        // refetchInterval: 300000
    })

    const workflowInfo = useMemo(() => {
        // TRƯỜNG HỢP EMPLOYEE
        if (isNotiEmp) {
            const count = performerData?.pendingTestItems ?? 0
            return {
                pendingValue: count,
                waitValue: 0,
                pendingLabel: 'chỉ tiêu cần thực hiện',
                waitLabel: undefined
            }
        }

        // TRƯỜNG HỢP MANAGER
        if (!managerData || !WORKFLOW_GROUP[type]) return null
        const config = WORKFLOW_GROUP[type]

        return {
            pendingValue: managerData[config.pendingKey as keyof typeof managerData] ?? 0,
            waitValue: 'waitKey' in config ? (managerData[config.waitKey as keyof typeof managerData] ?? 0) : 0,
            pendingLabel: config.pendingLabel,
            waitLabel: 'waitLabel' in config ? config.waitLabel : undefined
        }
    }, [managerData, performerData, type, isNotiEmp])

    const hasData = (workflowInfo?.pendingValue ?? 0) > 0 || (workflowInfo?.waitValue ?? 0) > 0
    const isSuccess = isNotiEmp ? isPerformerSuccess : isManagerSuccess

    useEffect(() => {
        if (isSuccess && hasData) {
            const timer = setTimeout(() => {
                setIsVisible(true)
                setIsClosing(false)
            }, 1000)
            return () => clearTimeout(timer)
        } else {
            setIsVisible(false)
        }
    }, [hasData, isSuccess])

    const handleClose = () => {
        setIsClosing(true)
        setTimeout(() => setIsVisible(false), 500)
    }

    if (!isVisible || !hasData) return null

    return createPortal(
        <div
            className={cn(
                'fixed bottom-4 left-4 right-4 z-[9999] transition-all duration-700 ease-in-out pointer-events-auto',
                isClosing ? 'translate-y-32 opacity-0' : 'translate-y-0 opacity-100 animate-in slide-in-from-bottom-12'
            )}
        >
            <div className='relative overflow-hidden rounded-md border border-blue-100 bg-white/95 p-3 shadow-[0_10px_40px_rgba(0,0,0,0.12)] backdrop-blur-md dark:bg-gray-900/95 dark:border-gray-800'>
                <div className='absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-50/50 dark:bg-blue-900/10 blur-3xl' />

                <div className='flex items-center justify-between relative z-10'>
                    <div className='flex items-center gap-4'>
                        <div className='relative shrink-0'>
                            <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200'>
                                <Bell className='h-5 w-5' />
                            </div>
                            <span className='absolute -top-1 -right-1 flex h-4 w-4'>
                                <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75'></span>
                                <span className='relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white dark:border-gray-900'></span>
                            </span>
                        </div>

                        <div className='flex flex-col'>
                            <h4 className='text-[10px] font-bold uppercase tracking-[0.1em] text-blue-600/80 dark:text-blue-400/80'>
                                Thông báo
                            </h4>
                            <div className='flex items-center gap-2 mt-0.5 whitespace-nowrap overflow-hidden'>
                                <div className='text-[13px] text-gray-800 dark:text-gray-100 font-medium leading-tight'>
                                    {/* Hiển thị logic Wait */}
                                    {workflowInfo?.waitValue && workflowInfo?.waitValue > 0 ? (
                                        <span>
                                            Bạn đang có <span className='font-bold text-blue-600'>{workflowInfo.waitValue}</span>{' '}
                                            {workflowInfo.waitLabel}
                                        </span>
                                    ) : (
                                        ''
                                    )}

                                    {/* Dấu phẩy ngăn cách nếu có cả 2 */}
                                    {workflowInfo?.waitValue && workflowInfo?.waitValue > 0 && workflowInfo?.pendingValue > 0 ? (
                                        <span>, </span>
                                    ) : (
                                        ''
                                    )}

                                    {/* Hiển thị logic Pending */}
                                    {workflowInfo?.pendingValue && workflowInfo?.pendingValue > 0 ? (
                                        <span>
                                            {workflowInfo.waitValue === 0 && 'Bạn đang có '}
                                            <span className='font-bold text-blue-500'> {workflowInfo.pendingValue}</span>{' '}
                                            {workflowInfo.pendingLabel}
                                        </span>
                                    ) : (
                                        ''
                                    )}
                                </div>

                                {onViewDetail && (
                                    <button
                                        onClick={() => {
                                            onViewDetail?.()
                                            handleClose()
                                        }}
                                        className='text-[13px] font-bold text-blue-500 cursor-pointer hover:underline ml-2 bg-transparent border-none p-0'
                                    >
                                        Xem chi tiết
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleClose}
                        className='group p-1.5 rounded-lg text-gray-400 transition-all hover:bg-gray-100 dark:hover:bg-gray-800'
                        title='Đóng'
                    >
                        <X className='h-5 w-5 transition-transform group-hover:rotate-90' />
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}
