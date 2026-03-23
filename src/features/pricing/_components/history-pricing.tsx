import { X } from 'lucide-react'
import { formatCurrency } from '~/utils/format'

interface PriceLog {
    id: string | number
    newPrice: number
    user: string
    unit: string
}

const logs: PriceLog[] = [
    {
        id: 1,
        newPrice: 120000,
        user: 'Nguyễn Văn A',
        unit: 'Mẫu'
    },
    { id: 2, newPrice: 125000, user: 'Trần Thị B', unit: 'Mẫu' }
]

const PriceHistoryLogs = ({ onClose }: { onClose: () => void }) => {
    return (
        <div className='w-full max-w-2xl bg-white rounded border border-slate-100 overflow-hidden mt-2'>
            <div className='bg-slate-50/80 px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2'>
                <span className='text-[13px] font-medium text-slate-700'>Lịch sử thay đổi giá</span>

                <X size={13} onClick={onClose} className='cursor-pointer' />
            </div>

            <div className='divide-y divide-slate-50'>
                {logs.map((log) => {
                    return (
                        <div key={log.id} className='px-3 py-2 hover:bg-slate-50/30 transition-colors group'>
                            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                                <div className='flex items-center'>
                                    <p>
                                        <span className='text-sm text-blue-500 decoration-slate-300'>
                                            {formatCurrency(log.newPrice)}
                                        </span>{' '}
                                        <span className='text-sm text-blue-500'>/{log.unit}</span>
                                    </p>
                                </div>

                                <div className='flex items-center gap-6'>
                                    <span className='text-sm font-medium text-slate-700 whitespace-nowrap'>{log.user}</span>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default PriceHistoryLogs
