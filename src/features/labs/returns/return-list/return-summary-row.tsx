import { FileSignature, Clock, CheckCircle, BarChart3 } from 'lucide-react'
import SummaryCard from '../../_componetns/card/summary-card'
import { useQuery } from '@tanstack/react-query'
import { returnApi } from '../return.api'

interface ResultSummaryRowProps {
    startDate?: number
    endDate?: number
}

export function ResultSummaryRow({ startDate, endDate }: ResultSummaryRowProps) {
    const { data: reportData } = useQuery({
        queryKey: ['return-report-summary', startDate, endDate],
        queryFn: () => returnApi.getReportQuotationBySampleReturn(startDate, endDate)
    })

    // Default values
    let waitingCreate = 0 // isActived = 1
    let pendingApprove = 0 // isActived = 3
    let approved = 0 // isActived = 4
    let total = 0

    if (reportData) {
        reportData.forEach((item) => {
            if (item.isActived === 1) {
                waitingCreate += item.totalCount
            } else if (item.isActived === 3) {
                pendingApprove += item.totalCount
            } else if (item.isActived === 4) {
                approved += item.totalCount
            }
        })
        // Total sum
        total = waitingCreate + pendingApprove + approved
    }

    return (
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <SummaryCard label='Tổng phiếu chuyển kết quả' value={total} icon={BarChart3} color='bg-blue-600' />

            {/* <SummaryCard label='Chờ tạo phiếu' value={waitingCreate} icon={FileSignature} color='bg-slate-500' /> */}
            <SummaryCard label='Chờ duyệt' value={pendingApprove} icon={Clock} color='bg-amber-500' />
            <SummaryCard label='Đã duyệt' value={approved} icon={CheckCircle} color='bg-green-600' />
        </div>
    )
}
