import { FilePlus, Clock, CheckCircle, Layers } from 'lucide-react'
import SummaryCard from '../../_componetns/card/summary-card'
import { useQuery } from '@tanstack/react-query'
import { receiptApi } from '../receipt.api'

interface SampleReceiptSummaryRowProps {
    startDate?: number
    endDate?: number
}

export function SampleReceiptSummaryRow({ startDate, endDate }: SampleReceiptSummaryRowProps) {
    const { data: reportData } = useQuery({
        queryKey: ['receipt-report-summary', startDate, endDate],
        queryFn: () => receiptApi.getReportQuotationBySampleReceipt(startDate, endDate)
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
        // Total is sum of these specific statuses as per user request
        total = waitingCreate + pendingApprove + approved
    }

    // Removed Loading Skeleton Loop to prevent UI flickering.
    // The AnimatedCounter inside SummaryCard will handle the number transition smoothly.

    return (
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <SummaryCard label='Tổng phiếu nhận mẫu' value={total} icon={Layers} color='bg-blue-600' />

            <SummaryCard label='Chờ tạo phiếu' value={waitingCreate} icon={FilePlus} color='bg-slate-500' />
            <SummaryCard label='Chờ duyệt' value={pendingApprove} icon={Clock} color='bg-amber-500' />
            <SummaryCard label='Đã duyệt' value={approved} icon={CheckCircle} color='bg-green-600' />
        </div>
    )
}
