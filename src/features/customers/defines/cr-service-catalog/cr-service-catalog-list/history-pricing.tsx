import { X } from 'lucide-react'
import { formatCurrency, formatDate } from '~/utils/format'
import { customerServiceCatalogApi } from '../cr-service-catalog.api'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/shadcn/table'

const HistoryPricing = ({ onClose, serviceId }: { onClose: () => void; serviceId: number }) => {
    const { data: items } = useQuery({
        queryKey: ['history-pricing', serviceId],
        queryFn: () =>
            customerServiceCatalogApi.getAllHistoryByServiceId({
                ServiceId: serviceId
            }),
        enabled: !!serviceId
    })

    const sortedItems = useMemo(() => {
        if (!items) return []
        return [...items].sort((a, b) => (b.spDate ?? 0) - (a.spDate ?? 0)) // mới nhất lên trước
    }, [items])

    console.log('sortedItems', sortedItems)

    return (
        <div className='w-full  bg-white rounded border border-blue-200 overflow-hidden mt-2'>
            <div className='bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                    <span className='text-sm font-semibold text-slate-800'>{`Lịch sử thay đổi giá của ${items?.[0]?.servicesCatalog?.servName}`}</span>
                </div>
                <button onClick={onClose} className='p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-500'>
                    <X size={18} />
                </button>
            </div>

            {/* Body */}
            <div className=' overflow-y-auto custom-scrollbar p-2 bg-white'>
                {sortedItems && sortedItems.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className='w-[50px]'>STT</TableHead>
                                <TableHead className='text-left'>Giá cũ</TableHead>
                                <TableHead className='text-left'>Giá mới</TableHead>
                                <TableHead>Ngày thay đổi</TableHead>
                                <TableHead>Người thay đổi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedItems.map((log, index) => (
                                <TableRow key={log.id}>
                                    <TableCell>{index + 1}</TableCell>

                                    <TableCell className='text-left text-slate-500 line-through'>
                                        {formatCurrency(log.spPricingOld)}
                                    </TableCell>
                                    <TableCell className='text-left font-bold text-blue-600'>
                                        {formatCurrency(log.spPricingNew)}
                                    </TableCell>
                                    <TableCell>{log.spDate ? formatDate(log.spDate) : '--'}</TableCell>
                                    <TableCell>
                                        {log.employee?.empFirstName + ' ' + log.employee?.empLastName || 'Hệ thống'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className='py-10 text-center text-slate-400 text-sm'>Chưa có lịch sử thay đổi giá</div>
                )}
            </div>
        </div>
    )
}

export default HistoryPricing
