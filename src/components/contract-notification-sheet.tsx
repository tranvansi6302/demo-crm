import { X, Bell } from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '~/utils/cns'
import { useAuthStore } from '~/stores/auth.store'
import { useQuery } from '@tanstack/react-query'
import { customerContractApi } from '~/features/customers/cr-customer-contract/cr-customer-contract.api'
import { mapIsActivedParamContract } from '~/utils/format'
import { Link } from 'react-router-dom'
import { addDays, isAfter, isBefore, startOfDay } from 'date-fns'

const NOTIFICATION_THRESHOLD_DAYS = 7

export function ContractNotificationSheet() {
    const [isVisible, setIsVisible] = useState(false)
    const [isClosing, setIsClosing] = useState(false)
    const { info } = useAuthStore()

    const { data: paymentData, isSuccess } = useQuery({
        queryKey: ['customer-contract-payment-summary'],
        queryFn: () => customerContractApi.getPaymentSummary(),
        enabled: !!info?.companyId
    })

    // const hasData = useMemo(() => {
    //     if (!paymentData) return false
    //     return paymentData.upcomingPaymentCount > 0 || paymentData.overduePaymentCount > 0 || paymentData.totalPaymentAmount > 0
    // }, [paymentData])

    const hasData = useMemo(() => {
        if (!paymentData) return false
        return paymentData.upcomingPaymentCount > 0
    }, [paymentData])

    // Hiển thị sau khi data load thành công (sau 1s)
    useEffect(() => {
        if (hasData && isSuccess) {
            const timer = setTimeout(() => {
                setIsVisible(true)
            }, 1000)
            return () => clearTimeout(timer)
        }
    }, [hasData, isSuccess])

    const handleClose = () => {
        setIsClosing(true)
        setTimeout(() => setIsVisible(false), 500)
    }

    // const formatShortAmount = (amount: number) => {
    //     if (amount >= 1000000000) return (amount / 1000000000).toFixed(1) + ' tỷ'
    //     if (amount >= 1000000) return (amount / 1000000).toFixed(1) + ' tr'
    //     return amount.toLocaleString() + ' đ'
    // }

    if (!isVisible || !hasData) return null

    return createPortal(
        <div
            className={cn(
                'fixed bottom-4 left-4 right-4 z-[9999] transition-all duration-700 ease-in-out pointer-events-auto',
                isClosing ? 'translate-y-32 opacity-0' : 'translate-y-0 opacity-100 animate-in slide-in-from-bottom-12'
            )}
        >
            <div className='relative overflow-hidden rounded-md border border-blue-100 bg-white/95 p-3 shadow-[0_10px_40px_rgba(0,0,0,0.12)] backdrop-blur-md dark:bg-gray-900/95 dark:border-gray-800'>
                {/* Decorative background element */}
                <div className='absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-50/50 dark:bg-blue-900/10 blur-3xl' />

                <div className='flex items-center justify-between relative z-10'>
                    <div className='flex items-center gap-4'>
                        <div className='relative shrink-0'>
                            <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none'>
                                <Bell className='h-5 w-5' />
                            </div>
                            {(paymentData?.upcomingPaymentCount > 0 || paymentData.overduePaymentCount > 0) && (
                                <span className='absolute -top-1 -right-1 flex h-4 w-4'>
                                    <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75'></span>
                                    <span className='relative inline-flex rounded-full h-4 w-4 bg-red-500 border-2 border-white dark:border-gray-900'></span>
                                </span>
                            )}
                        </div>

                        <div className='flex flex-col'>
                            <h4 className='text-[10px] font-bold uppercase tracking-[0.1em] text-blue-600/80 dark:text-blue-400/80'>
                                Thông báo
                            </h4>
                            <div className='flex items-center gap-2 mt-0.5 whitespace-nowrap overflow-hidden'>
                                <p className='text-[13px] text-gray-800 dark:text-gray-100 font-medium leading-tight flex items-center gap-3'>
                                    {/* <span className='flex items-center gap-1.5'>
                                        <span className={cn('w-2 h-2 rounded-full', paymentData.overduePaymentCount > 0 ? 'bg-red-500 animate-pulse' : 'bg-gray-300')} />
                                        Quá hạn: <span className={cn('font-bold', paymentData.overduePaymentCount > 0 ? 'text-red-600' : 'text-gray-500')}>{paymentData.overduePaymentCount}</span>
                                    </span>
                                    <span className='w-px h-3 bg-gray-200 dark:bg-gray-700' /> */}
                                    <span className='flex items-center gap-1.5'>
                                        {/* <span
                                            className={cn(
                                                'w-2 h-2 rounded-full',
                                                paymentData.upcomingPaymentCount > 0 ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'
                                            )}
                                        /> */}
                                        Bạn có
                                        <span
                                            className={cn(
                                                'font-bold',
                                                paymentData?.upcomingPaymentCount > 0 ? 'text-blue-600' : 'text-gray-500'
                                            )}
                                        >
                                            {paymentData?.upcomingPaymentCount}
                                        </span>
                                        hợp đồng sắp đến hạn
                                    </span>
                                    {/* <span className='w-px h-3 bg-gray-200 dark:bg-gray-700' />
                                    <span className='flex items-center gap-1.5 text-gray-500 dark:text-gray-400'>
                                        Tổng tiền:{' '}
                                        <span className='font-bold text-gray-900 dark:text-white'>
                                            {formatShortAmount(paymentData.totalPaymentAmount)}
                                        </span>
                                    </span> */}
                                </p>
                                {/* <Link
                                    to='/crm/contract'
                                    onClick={() => setIsVisible(false)}
                                    className='ml-4 text-[12px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex items-center gap-0.5 group shrink-0'
                                >
                                    Chi tiết
                                    <span className='inline-block transition-transform group-hover:translate-x-0.5'>→</span>
                                </Link> */}
                            </div>
                        </div>
                    </div>

                    <div className='flex items-center'>
                        <button
                            onClick={handleClose}
                            className='group p-1.5 rounded-lg text-gray-400 transition-all hover:bg-gray-100 dark:hover:bg-gray-800'
                            title='Đóng'
                        >
                            <X className='h-5 w-5 transition-transform group-hover:rotate-90' />
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    )
}
