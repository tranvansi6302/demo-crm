// import type { ProcessStatisticResType } from './process-statistic.type'
import { TrendingUp, Wallet, Percent, Receipt, FileText } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { homeApi } from '../home.api'
import { formatCurrency } from '~/utils/format'
import { LightSummaryCard } from '../summary-quotation'

export default function ReportQuotationStatistics({ start, end }: { start?: number; end?: number }) {
    const { data: quotationReportSummary } = useQuery({
        queryKey: ['get-report-quotation-summary', start, end],
        queryFn: () => homeApi.getQuotationReportSummary(start as number, end as number),
        enabled: !!start && !!end
    })

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3'>
            {/* Doanh thu trước thuế */}

            <LightSummaryCard
                label='Doanh thu trước thuế'
                value={
                    quotationReportSummary?.totalQuotationAmountBeforeTax
                        ? formatCurrency(quotationReportSummary?.totalQuotationAmountBeforeTax)
                        : 0
                }
                icon={TrendingUp}
                iconColor='text-green-600'
                iconBg='bg-green-50'
                borderColor='border-green-200'
            />
            {/* Card Đang xử lý */}

            <LightSummaryCard
                label='Doanh thu sau thuế'
                value={
                    quotationReportSummary?.totalQuotationAmount
                        ? formatCurrency(quotationReportSummary?.totalQuotationAmount)
                        : 0
                }
                icon={Wallet}
                iconColor='text-blue-600'
                iconBg='bg-blue-50'
                borderColor='border-blue-200'
            />
            <LightSummaryCard
                label='Tổng giá thầu'
                value={
                    quotationReportSummary?.totalContractorPrice
                        ? formatCurrency(quotationReportSummary?.totalContractorPrice)
                        : 0
                }
                icon={FileText}
                iconColor='text-indigo-600'
                iconBg='bg-indigo-50'
                borderColor='border-indigo-200'
            />

            {/* Giá giảm */}
            <LightSummaryCard
                label='Giá giảm'
                value={
                    quotationReportSummary?.totalDiscountAmount ? formatCurrency(quotationReportSummary?.totalDiscountAmount) : 0
                }
                icon={Percent}
                iconColor='text-orange-600'
                iconBg='bg-orange-50'
                borderColor='border-orange-200'
            />

            <LightSummaryCard
                label='Thuế VAT'
                value={quotationReportSummary?.totalVatAmount ? formatCurrency(quotationReportSummary?.totalVatAmount) : 0}
                icon={Receipt}
                iconColor='text-slate-600'
                iconBg='bg-slate-50'
                borderColor='border-slate-200'
            />
        </div>
    )
}
