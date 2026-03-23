import { useQuery } from '@tanstack/react-query'
import { CheckCircle, Clock, Layers, XIcon } from 'lucide-react'
import SummaryCard from '../../_componetns/card/summary-card'
import { quotationApi } from '../quotation.api'

interface QuotationSummaryRowProps {
    startDate?: number
    endDate?: number
}

export function QuotationSummaryRow({ startDate, endDate }: QuotationSummaryRowProps) {
    const { data: reportData } = useQuery({
        queryKey: ['quotation-report-summary', startDate, endDate],
        queryFn: () => quotationApi.getReportQuotation(startDate, endDate)
    })

    return (
        <div className='grid grid-cols-1 md:grid-cols-4 gap-2'>
            <SummaryCard label='Tổng phiếu báo giá' value={reportData?.totalQuotation ?? 0} icon={Layers} color='bg-blue-600' />

            <SummaryCard
                label='Đang xử lý'
                value={reportData?.totalQuotationProcesscing ?? 0}
                icon={Clock}
                color='bg-orange-600'
            />
            <SummaryCard
                label='Hoàn thành'
                value={reportData?.sampleReturnProcessing ?? 0}
                icon={CheckCircle}
                color='bg-green-600'
            />
            <SummaryCard label='Đã hủy' value={reportData?.quotationDeleted ?? 0} icon={XIcon} color='bg-red-600' />
            {/* <SummaryCard
                label='Số lượng khách hàng'
                value={totalCustomer?.totalQuotationCustomers ?? 0}
                icon={Users}
                color='bg-cyan-600'
            /> */}
        </div>
    )
}
