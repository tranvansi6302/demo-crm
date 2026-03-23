import { CustomCard } from '~/components/customs/cus-card'
// import type { ProcessStatisticResType } from './process-statistic.type'
import { Percent, Receipt, DollarSign, Users } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { formatCurrency } from '~/utils/format'
import { homeApi } from '../../home.api'

export default function QuotationDetailCard({ start, end }: { start: number; end: number }) {
    const { data: dataStatistics } = useQuery({
        queryKey: ['get-report-quotation-summary', start, end],
        queryFn: () => homeApi.getQuotationReportSummary(start as number, end as number),
        enabled: !!start && !!end
    })

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2'>
            {/* Doanh thu trước thuế */}
            <CustomCard className='p-0 flex-1 overflow-hidden'>
                <div className='px-3 py-4 h-full bg-green-500 dark:bg-green-600 flex items-center justify-between min-h-20'>
                    <div className='flex flex-col gap-1'>
                        <div className='text-xs text-white/90'>Tổng số tiền</div>
                        <div className='text-2xl font-bold text-white'>
                            {dataStatistics?.totalQuotationAmount ? formatCurrency(dataStatistics?.totalQuotationAmount) : 0}
                        </div>
                    </div>
                    <DollarSign className='h-8 w-8 text-white/80 shrink-0' />
                </div>
            </CustomCard>
            {/* Card Đang xử lý */}
            <CustomCard className='p-0 flex-1 overflow-hidden'>
                <div className='px-3 py-4 h-full bg-blue-500 dark:bg-blue-600 flex items-center justify-between min-h-20'>
                    <div className='flex flex-col gap-1'>
                        <div className='text-xs text-white/90'>Tổng khách hàng</div>
                        <div className='text-2xl font-bold text-white'>
                            {dataStatistics?.totalCustomers ? dataStatistics?.totalCustomers : 0}
                        </div>
                    </div>
                    <Users className='h-8 w-8 text-white/80 shrink-0' />
                </div>
            </CustomCard>
            {/* Giá giảm */}
            <CustomCard className='p-0 flex-1 overflow-hidden'>
                <div className='px-3 py-4 h-full bg-violet-500 dark:bg-violet-600 flex items-center justify-between min-h-20'>
                    <div className='flex flex-col gap-1'>
                        <div className='text-xs text-white/90'>Tổng VAT</div>
                        <div className='text-2xl font-bold text-white'>
                            {dataStatistics?.totalVatAmount ? formatCurrency(dataStatistics?.totalVatAmount) : 0}
                        </div>
                    </div>
                    <Receipt className='h-8 w-8 text-white/80 shrink-0' />
                </div>
            </CustomCard>
            {/* Thuế VAT */}
            <CustomCard className='p-0 flex-1 overflow-hidden'>
                <div className='px-3 py-4 h-full bg-orange-500 dark:bg-orange-600 flex items-center justify-between min-h-20'>
                    <div className='flex flex-col gap-1'>
                        <div className='text-xs text-white/90'>Tổng giảm giá</div>
                        <div className='text-2xl font-bold text-white'>
                            {dataStatistics?.totalDiscountAmount ? formatCurrency(dataStatistics?.totalDiscountAmount) : 0}
                        </div>
                    </div>
                    <Percent className='h-8 w-8 text-white/80 shrink-0' />
                </div>
            </CustomCard>
        </div>
    )
}
