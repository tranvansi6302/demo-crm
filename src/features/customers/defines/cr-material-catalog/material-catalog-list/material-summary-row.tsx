import { Clock, CheckCircle, Layers, XIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { materialApi } from '../material-catalog.api'
import SummaryCard from '~/features/labs/_componetns/card/summary-card'

export function MaterialSummaryRow() {
    const { data: reportData } = useQuery({
        queryKey: ['material-catalog-summary'],
        queryFn: () => materialApi.getTotal()
    })

    return (
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
            <SummaryCard label='Tổng nguyên vật liệu' value={reportData?.materialsTotal ?? 0} icon={Layers} color='bg-blue-600' />

            <SummaryCard
                label='Đang hoạt động'
                value={reportData?.activeMaterialssTotal ?? 0}
                icon={Clock}
                color='bg-green-600'
            />
            <SummaryCard
                label='Ngừng hoạt động'
                value={reportData?.inactiveMaterialssTotal ?? 0}
                icon={CheckCircle}
                color='bg-orange-600'
            />
            <SummaryCard label='Đã xóa' value={reportData?.deletesMaterialssTotal ?? 0} icon={XIcon} color='bg-red-600' />
        </div>
    )
}
