import { Clock, CheckCircle, FilePlus, Repeat } from 'lucide-react'
import SummaryCard from '../../_componetns/card/summary-card'
import { useQuery } from '@tanstack/react-query'
import { transferApi } from '../transfer.api'
import { useMemo } from 'react'

const transferSummary = {
    waitingCreate: 0,
    pendingApprove: 0,
    approved: 0
}

const transferTotal = transferSummary.waitingCreate + transferSummary.pendingApprove + transferSummary.approved

const TRANSFER_STATUS_MAP: Record<number, { label: string; icon: any; color: string }> = {
    4: {
        label: 'Chờ tạo phiếu',
        icon: FilePlus,
        color: 'bg-slate-500'
    },
    5: {
        label: 'Chờ duyệt',
        icon: Clock,
        color: 'bg-amber-500'
    },
    6: {
        label: 'Đã duyệt',
        icon: CheckCircle,
        color: 'bg-emerald-500'
    }
}

export function TransferSummaryRow({ startDate, endDate }: { startDate: number; endDate: number }) {
    const { data: listReport } = useQuery({
        queryKey: ['Transfer-Summary-Row', startDate, endDate],
        queryFn: () => transferApi.getReportQuotationBySampleTransfer(startDate, endDate)
    })

    const summary = useMemo(() => {
        if (!listReport) return { total: 0, items: [] }

        let total = 0

        const items = listReport.map((item) => {
            total += item.totalCount
            const config = TRANSFER_STATUS_MAP[item.isActived]
            return {
                key: item.isActived,
                label: config?.label ?? 'Không xác định',
                value: item.totalCount,
                icon: config?.icon ?? FilePlus,
                color: config?.color ?? 'bg-gray-400'
            }
        })

        return { total, items }
    }, [listReport])

    return (
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-4'>
            <SummaryCard label='Tổng phiếu chuyển mẫu' value={summary.total} icon={Repeat} color='bg-blue-600' />
            {summary?.items?.map((item, index) => {
                return <SummaryCard key={index} label={item?.label} value={item.value} icon={item?.icon} color={item?.color} />
            })}

            {/* <SummaryCard label='Chờ tạo phiếu' value={transferSummary.waitingCreate} icon={FilePlus} color='bg-slate-500' />
            <SummaryCard label='Chờ duyệt' value={transferSummary.pendingApprove} icon={Clock} color='bg-amber-500' />
            <SummaryCard label='Đã duyệt' value={transferSummary.approved} icon={CheckCircle} color='bg-green-600' /> */}
        </div>
    )
}
