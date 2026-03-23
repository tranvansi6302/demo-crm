import { useQuery } from '@tanstack/react-query'
import { CheckCircle, ClipboardList, Clock, DollarSign, XCircle } from 'lucide-react'
import { CustomCard } from '~/components/customs/cus-card'
import { quotationApi } from '../labs/quotations/quotation.api'
import { formatCurrency } from '~/utils/format'

export function QuotationSummaryByNow({ startDate, endDate }: { startDate?: number; endDate?: number }) {
    const { data: reportData } = useQuery({
        queryKey: ['quotation-report-summary', startDate, endDate],
        queryFn: () => quotationApi.getReportQuotation(startDate, endDate)
    })

    return (
        <div className='grid grid-cols-1 md:grid-cols-5 gap-3 mt-3'>
            {/* Tổng giá trị */}
            <LightSummaryCard
                label='Tổng giá trị'
                value={formatCurrency(reportData?.quotationAmount || 0)}
                icon={DollarSign}
                iconColor='text-purple-600'
                iconBg='bg-purple-50'
                borderColor='border-purple-200'
            />

            {/* Tổng báo giá */}
            <LightSummaryCard
                label='Tổng số lượng báo giá'
                value={reportData?.totalQuotation ?? 0}
                icon={ClipboardList}
                iconColor='text-blue-600'
                iconBg='bg-blue-50'
                borderColor='border-blue-200'
            />

            {/* Chờ duyệt */}
            <LightSummaryCard
                label='Đang xử lý'
                value={reportData?.totalQuotationProcesscing ?? 0}
                icon={Clock}
                iconColor='text-amber-600'
                iconBg='bg-amber-50'
                borderColor='border-amber-200'
            />

            {/* Đã duyệt */}
            <LightSummaryCard
                label='Hoàn thành'
                value={reportData?.quotationCompleted ?? 0}
                icon={CheckCircle}
                iconColor='text-green-600'
                iconBg='bg-green-50'
                borderColor='border-green-200'
            />

            {/* Đã hủy */}
            <LightSummaryCard
                label='Đã hủy'
                value={reportData?.quotationDeleted ?? 0}
                icon={XCircle}
                iconColor='text-red-600'
                iconBg='bg-red-50'
                borderColor='border-red-200'
            />
        </div>
    )
}

// Light, professional summary card component
export function LightSummaryCard({
    label,
    value,
    icon: Icon,
    iconColor,
    iconBg,
    borderColor
}: {
    label: string
    value: number | string
    icon: any
    iconColor: string
    iconBg: string
    borderColor: string
}) {
    // Determine gradient background based on border color
    const gradientBg = borderColor.includes('purple')
        ? 'bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-900/30 dark:to-gray-900'
        : borderColor.includes('blue')
          ? 'bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-gray-900'
          : borderColor.includes('amber')
            ? 'bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-gray-900'
            : borderColor.includes('green')
              ? 'bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-gray-900'
              : borderColor.includes('slate')
                ? 'bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-900/30 dark:to-gray-900'
                : borderColor.includes('orange')
                  ? 'bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-gray-900'
                  : borderColor.includes('indigo')
                    ? 'bg-gradient-to-br from-indigo-100 to-indigo-50 dark:from-indigo-900/30 dark:to-indigo-900'
                    : 'bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-900/30 dark:to-gray-900'

    return (
        <CustomCard
            className={`p-4 flex items-center justify-between border-l-4 ${borderColor} ${gradientBg} hover:shadow-md transition-all duration-200`}
        >
            <div className='flex flex-col'>
                <div className='text-sm font-medium text-gray-500 dark:text-gray-400  truncate max-w-40' title={label}>
                    {label}
                </div>
                <div className='text-2xl font-bold mt-1 text-gray-900 dark:text-gray-100'>{value ?? '--'}</div>
            </div>
            <div className={`p-3 ${iconBg} rounded-lg shrink-0`}>
                <Icon className={`size-6 ${iconColor}`} />
            </div>
        </CustomCard>
    )
}
