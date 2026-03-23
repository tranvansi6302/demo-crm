import { CheckCircle2, X } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CustomCard } from '~/components/customs/cus-card'
import { CHART_COLORS, CustomPieChart } from '~/components/customs/cus-chart'
import type { CustomerCatalogStatisticResType } from '../cr-customer-catalog.type'
import { customerCatalogApi } from '../cr-customer-catalog.api'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

// Mock data cho thống kê khách hàng
const mockStatisticsData: CustomerCatalogStatisticResType = {
    overview: {
        totalUsers: 8,
        activeUsers: 7
    },
    timeStats: {
        usersByMonth: [
            { month: '2024-02', count: 1 },
            { month: '2024-03', count: 0 },
            { month: '2024-04', count: 2 },
            { month: '2024-05', count: 1 },
            { month: '2024-06', count: 0 },
            { month: '2024-07', count: 1 },
            { month: '2024-08', count: 2 },
            { month: '2024-09', count: 0 },
            { month: '2024-10', count: 2 },
            { month: '2024-11', count: 3 },
            { month: '2024-12', count: 1 },
            { month: '2025-01', count: 2 }
        ]
    },
    typeStats: [
        { typeId: 1, typeName: 'Hợp đồng không thời hạn', count: 3 },
        { typeId: 2, typeName: 'Hợp đồng có thời hạn', count: 4 },
        { typeId: 3, typeName: 'Hợp đồng thử việc', count: 1 }
    ],
    contactStats: {
        hasPhone: 6,
        hasEmail: 5,
        missingContact: 2
    },
    dataQualityStats: {
        missingFullName: 1,
        missingPhone: 2,
        missingEmail: 3
    }
}

function CustomerCatalogSummary() {
    const currentYear = new Date().getFullYear()
    const { data: quotationsByMonth } = useQuery({
        queryKey: ['get-report-customer-monthly-summary'],
        queryFn: () =>
            customerCatalogApi.getReportCustomerMonthlySummary({
                year: currentYear
            })
    })
    const { data: allReportCustomerTotal } = useQuery({
        queryKey: ['get-report-customer-total'],
        queryFn: () => customerCatalogApi.getReportCustomerTotal()
    })
    const { data: allReportCustomerTypeTotal } = useQuery({
        queryKey: ['get-report-customer-type-total'],
        queryFn: () => customerCatalogApi.getReportCustomerTypeTotal()
    })

    const chartData = quotationsByMonth?.map((item) => {
        return {
            name: `T${item.month}`,
            value: item.totalCustomers,
            amount: item.totalActive
        }
    })

    const PieChart = useMemo(() => {
        return allReportCustomerTypeTotal && allReportCustomerTypeTotal.length > 0
            ? allReportCustomerTypeTotal.map((item, index) => ({
                  name: item.typeName,
                  value: item.totalCustomer,
                  color: CHART_COLORS.blue[index % CHART_COLORS.blue.length] || CHART_COLORS.blue[0]
              }))
            : [{ name: 'Trống', value: 1, color: '#e5e7eb' }]
    }, [allReportCustomerTypeTotal])

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2'>
            {/* Card Tổng khách hàng - Gộp 2 phần */}

            <div className='flex flex-col gap-2'>
                <CustomCard className='p-0 flex-1 overflow-hidden'>
                    {/* Phần Đang hoạt động */}
                    <div className='px-3 py-2 h-full bg-green-500 dark:bg-green-600 flex items-center justify-between'>
                        <div className='flex flex-col'>
                            <div className='text-xs text-white'>Đang hoạt động</div>
                            <div className='text-2xl font-bold text-white'>
                                {allReportCustomerTotal?.activeCustomersTotal ?? 0}
                            </div>
                        </div>
                        <CheckCircle2 className='size-5 text-white shrink-0' />
                    </div>
                </CustomCard>

                <CustomCard className='p-0 flex-1 overflow-hidden'>
                    {/* Phần Ngừng hoạt động */}
                    <div className='px-3 py-2 h-full bg-gray-400 dark:bg-gray-600 flex items-center justify-between'>
                        <div className='flex flex-col'>
                            <div className='text-xs text-white'>Ngừng hoạt động</div>
                            <div className='text-2xl font-bold text-white'>
                                {allReportCustomerTotal?.deletedCustomersTotal ?? 0}
                            </div>
                        </div>
                        <X className='size-5 text-white shrink-0' />
                    </div>
                </CustomCard>
            </div>

            {/* Card Loại hợp đồng */}
            <CustomCard className='p-2'>
                <div className='text-xs text-muted-foreground mb-1.5'>Loại khách hàng</div>
                <CustomPieChart size={120} data={PieChart} totalLabel={allReportCustomerTypeTotal?.length} />
            </CustomCard>

            {/* Biểu đồ thống kê theo tháng */}
            <CustomCard className='p-2 md:col-span-2 lg:col-span-2'>
                <div className='text-xs font-semibold text-muted-foreground mb-2'>Thống kê khách hàng theo tháng</div>

                <div className='w-full' style={{ height: '140px' }}>
                    <ResponsiveContainer width='100%' height='100%'>
                        <BarChart data={chartData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#f1f5f9' />
                            <XAxis dataKey='name' axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                                domain={[0, 'dataMax + 1']}
                            />
                            <Tooltip
                                content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                        return (
                                            <div className='bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 shadow-lg'>
                                                <p className='text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1'>
                                                    {payload[0].payload.name}
                                                </p>
                                                <p className='text-sm font-bold text-blue-600 dark:text-blue-400'>
                                                    {payload[0].value} khách hàng
                                                </p>
                                            </div>
                                        )
                                    }
                                    return null
                                }}
                            />
                            <Bar dataKey='value' fill={CHART_COLORS.blue[0]} radius={[4, 4, 0, 0]}>
                                <LabelList
                                    dataKey='value'
                                    position='top'
                                    style={{ fill: '#3b82f6', fontSize: '11px', fontWeight: 600 }}
                                    formatter={(value: number) => (value > 0 ? value : '')}
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CustomCard>
        </div>
    )
}

export default CustomerCatalogSummary
