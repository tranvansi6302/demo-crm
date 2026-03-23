import { useMemo } from 'react'
import { customerContractApi } from '../cr-customer-contract.api'
import { useQuery } from '@tanstack/react-query'

// // --- Data giả lập ---
// const CONTRACT_TYPE_DATA = [
//     { name: 'Chính thức', value: 4, color: '#3b82f6' }, // Blue
//     { name: 'Thử việc', value: 2, color: '#a855f7' }, // Purple
//     { name: 'Cộng tác viên', value: 2, color: '#f59e0b' } // Orange
// ]

// const EXPIRING_DATA = [
//     { name: 'Sắp hết hạn', value: 2, color: '#10b981' }, // Emerald
//     { name: 'Hêt hạn', value: 6, color: '#e2e8f0' } // Gray
// ]

// const CUS_DATA = [
//     { name: 'Khách hàng A', value: 2, color: '#10b981' }, // Emerald,
//     { name: 'Khách hàng B', value: 4, color: '#a855f7' } // Emerald
// ]

export const ContractDashboard = () => {
    const FIXED_COLORS = useMemo(
        () => [
            '#3b82f6', // blue
            '#10b981', // green
            '#8b5cf6', // purple
            '#f59e0b', // orange
            '#ef4444', // red
            '#06b6d4', // cyan
            '#ec4899', // pink
            '#84cc16', // lime
            '#f97316', // orange-600
            '#6366f1', // indigo
            '#14b8a6', // teal
            '#a855f7' // purple-500
        ],
        []
    )

    const { data: apiData } = useQuery({
        queryKey: ['customer-catalog-statistical'],
        queryFn: () => customerContractApi.getTotal()
        // enabled: !!info?.companyId
    })

    const { data: paymentData } = useQuery({
        queryKey: ['customer-contract-payment-summary'],
        queryFn: () => customerContractApi.getPaymentSummary()
    })

    const dashboardData = useMemo(() => {
        if (!apiData) return null

        const byStatus = apiData.byStatus

        const expiring = [
            apiData.expiredStatistics.nearlyExpiredCount > 0 && {
                name: 'Sắp hết hạn',
                value: apiData.expiredStatistics.nearlyExpiredCount,
                color: '#10b981'
            },
            apiData.expiredStatistics.expiredCount > 0 && {
                name: 'Hết hạn',
                value: apiData.expiredStatistics.expiredCount,
                color: '#e2e8f0'
            }
        ].filter(Boolean)

        return {
            total: byStatus?.contractsTotal,

            active: byStatus?.activeContractsTotal ?? 0,

            inactive: byStatus?.inactiveContractsTotal ?? 0,

            byType: apiData.byType.map((item, i) => ({
                name: item.contractsTypeName,
                value: item.totalContracts,
                color: FIXED_COLORS[i % FIXED_COLORS.length]
            })),

            expiring: expiring,

            customers: apiData.byCustomer.map((item, i) => ({
                name: item.customerCompanyName || item.contactPerson || `Khách hàng #${item.customerId}`,
                value: item.totalContracts,
                color: FIXED_COLORS[i % FIXED_COLORS.length]
            }))
        }
    }, [apiData, FIXED_COLORS])

    const paymentStats = useMemo(() => {
        if (!paymentData) return null

        return {
            upcoming: [
                {
                    name: 'Sắp thanh toán',
                    value: paymentData.upcomingPaymentCount,
                    color: '#3b82f6'
                }
            ],
            overdue: [
                {
                    name: 'Quá hạn',
                    value: paymentData.overduePaymentCount,
                    color: '#ef4444'
                }
            ],
            totalAmount: [
                {
                    name: 'Tổng tiền',
                    value: paymentData.totalPaymentAmount,
                    color: '#8b5cf6'
                }
            ]
        }
    }, [paymentData])

    const formatShortAmount = (amount: number) => {
        if (amount >= 1000000000) return (amount / 1000000000).toFixed(1) + ' tỷ'
        if (amount >= 1000000) return (amount / 1000000).toFixed(1) + ' tr'
        return amount.toLocaleString()
    }

    return (
        <div className='grid grid-cols-1 md:grid-cols-5 gap-2 mb-3'>
            {/* 1. Tổng hợp đồng */}
            <div className='bg-blue-600 rounded px-3 py-2 flex flex-col items-center justify-center text-white'>
                <p className='text-xs font-medium mb-1 opacity-90'>Tổng hợp đồng</p>
                <span className='text-3xl font-bold'>{dashboardData?.total ?? 0}</span>
            </div>

            {/* 2. Trạng thái hoạt động */}
            <div className='flex flex-col gap-1'>
                <div className='bg-emerald-500 rounded px-3 py-1.5 flex justify-between items-center text-white flex-1'>
                    <p className='text-[11px]'>Đang hoạt động</p>
                    <p className='text-xl font-bold'>{dashboardData?.active ?? 0}</p>
                </div>
                <div className='bg-slate-400 rounded px-3 py-1.5 flex justify-between items-center text-white flex-1'>
                    <p className='text-[11px]'>Ngừng hoạt động</p>
                    <p className='text-xl font-bold'>{dashboardData?.inactive ?? 0}</p>
                </div>
            </div>

            {/* 3. Sắp đến hạn thanh toán */}
            <div className='bg-blue-100 rounded px-3 py-2 border border-blue-300 flex flex-col items-center justify-center transition-all hover:shadow-md h-full'>
                <p className='text-[10px] font-bold text-blue-600 mb-auto uppercase tracking-wider'>Sắp đến hạn TT</p>
                <div className='flex-1 flex items-center justify-center mb-auto'>
                    <span className='text-2xl font-bold text-blue-700'>{paymentData?.upcomingPaymentCount ?? 0}</span>
                </div>
            </div>

            {/* 4. Quá hạn thanh toán */}
            <div className='bg-red-100 rounded px-3 py-2 border border-red-300 flex flex-col items-center justify-center transition-all hover:shadow-md h-full'>
                <p className='text-[10px] font-bold text-red-600 mb-auto uppercase tracking-wider'>Quá hạn TT</p>
                <div className='flex-1 flex items-center justify-center mb-auto'>
                    <span className='text-2xl font-bold text-red-700'>{paymentData?.overduePaymentCount ?? 0}</span>
                </div>
            </div>

            {/* 5. Tổng tiền thanh toán */}
            <div className='bg-purple-100 rounded px-3 py-2 border border-purple-300 flex flex-col items-center justify-center transition-all hover:shadow-md h-full'>
                <p className='text-[10px] font-bold text-purple-600 mb-auto uppercase tracking-wider'>Tổng tiền TT</p>
                <div className='flex-1 flex items-center justify-center mb-auto'>
                    <span className='text-2xl font-bold text-purple-700'>
                        {formatShortAmount(paymentData?.totalPaymentAmount ?? 0)}
                    </span>
                </div>
            </div>
        </div>
    )
}
