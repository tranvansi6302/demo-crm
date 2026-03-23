import { useQuery } from '@tanstack/react-query'
import { CheckCircle, Clock, X } from 'lucide-react'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { DialogDescription } from '~/shadcn/dialog'
import { formatDate } from '~/utils/format'
import { quotationApi } from '../quotation.api'
import { CustomButton } from '~/components/customs/cus-button'

interface QuotationHistoryDialogProps {
    open: boolean
    setOpen: (open: boolean) => void
    quotationId: number | null
}

export default function QuotationHistoryDialog({ open, setOpen, quotationId }: QuotationHistoryDialogProps) {
    const { data: historyData, isLoading } = useQuery({
        queryKey: ['quotation-history', quotationId],
        queryFn: () => quotationApi.getQuotationExecutionHistory(quotationId!),
        enabled: open && !!quotationId
    })

    // Helper function để hiển thị giá trị hoặc "chưa có thông tin"
    const displayValue = (value: string | number | null | undefined): string => {
        if (value === null || value === undefined || value === '') {
            return 'Chưa có thông tin'
        }
        if (typeof value === 'number' && value < 0) {
            return 'Chưa có thông tin'
        }
        return String(value)
    }

    // Helper function để format ngày hoặc hiển thị "chưa có thông tin"
    const displayDate = (date: number | null | undefined): string => {
        if (date === null || date === undefined || date < 0) {
            return 'Chưa có thông tin'
        }
        return formatDate(date, true)
    }

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent className='max-w-[900px]'>
                <CustomDialogHeader className='flex flex-row items-center justify-between space-y-0 pb-0 mb-0'>
                    <div>
                        <CustomDialogTitle>Lịch sử giai đoạn</CustomDialogTitle>
                        <DialogDescription>Chi tiết lịch sử các giai đoạn xử lý báo giá</DialogDescription>
                    </div>
                    <CustomButton onClick={() => setOpen(false)} mode='soft' color={'error'} size='sm' className='h-8 w-8 p-0'>
                        <X className='h-5 w-5' />
                    </CustomButton>
                </CustomDialogHeader>

                <div className='max-h-[600px] overflow-auto'>
                    {isLoading ? (
                        <div className='flex justify-center p-8'>
                            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
                        </div>
                    ) : historyData && historyData.length > 0 ? (
                        <div className='relative border-l-2 border-gray-200 ml-4 my-4 space-y-2'>
                            {historyData.map((item, index) => (
                                <div key={index} className='relative pl-8'>
                                    {/* Timeline dot */}
                                    <div className='absolute -left-[9px] top-0 bg-white border-2 border-blue-500 rounded-full w-4 h-4'></div>

                                    {/* Content Card */}
                                    <div className='bg-white border rounded  px-3 py-2'>
                                        <div className='flex justify-between items-start mb-2 border-b pb-2'>
                                            <h3 className='text-[15px] font-semibold text-blue-700 flex items-center gap-2'>
                                                <div className='p-1 bg-blue-50 rounded'>
                                                    {index + 1}. {item.processName}
                                                </div>
                                            </h3>
                                            {(() => {
                                                if (
                                                    item.processTypeCanceled !== null &&
                                                    item.processTypeCanceled !== undefined &&
                                                    item.processTypeCanceled !== ''
                                                ) {
                                                    return (
                                                        <span className='px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded border border-red-200'>
                                                            Đã hủy
                                                        </span>
                                                    )
                                                }

                                                if (item.isActived === 0) {
                                                    return (
                                                        <span className='px-2 py-1 bg-yellow-50 text-yellow-700 text-xs font-medium rounded border border-yellow-200'>
                                                            Đang xử lý
                                                        </span>
                                                    )
                                                }

                                                if (item.isActived === 1 || (item.processType === 1 && item.isActived === 8)) {
                                                    return (
                                                        <span className='px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded border border-green-200'>
                                                            Hoàn thành
                                                        </span>
                                                    )
                                                }

                                                return (
                                                    <span className='px-2 py-1 bg-gray-50 text-gray-700 text-xs font-medium rounded border border-gray-200'>
                                                        Chưa xác định
                                                    </span>
                                                )
                                            })()}
                                        </div>

                                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 text-sm'>
                                            {/* Created Info */}
                                            <div className='space-y-2'>
                                                <div className='font-semibold text-gray-700 flex items-center gap-2 border-b border-dashed pb-1 w-fit'>
                                                    <Clock className='w-4 h-4 text-orange-500' />
                                                    Thông tin khởi tạo
                                                </div>
                                                <div className='grid grid-cols-[100px_1fr] gap-1'>
                                                    <span className='text-gray-500'>Người tạo:</span>
                                                    <span className='font-medium'>{displayValue(item.createdEmployeeName)}</span>

                                                    <span className='text-gray-500'>Phòng ban:</span>
                                                    <span>{displayValue(item.createdDepartmentName)}</span>

                                                    <span className='text-gray-500'>Thời gian:</span>
                                                    <span>{displayDate(item.createdAt)}</span>
                                                </div>
                                            </div>

                                            {/* Approved Info */}
                                            <div className='space-y-2'>
                                                <div className='font-semibold text-gray-700 flex items-center gap-2 border-b border-dashed pb-1 w-fit'>
                                                    <CheckCircle className='w-4 h-4 text-green-500' />
                                                    Thông tin duyệt
                                                </div>
                                                <div className='grid grid-cols-[100px_1fr] gap-1'>
                                                    <span className='text-gray-500'>Người duyệt:</span>
                                                    <span className='font-medium'>{displayValue(item.approvedEmployeeName)}</span>

                                                    <span className='text-gray-500'>Phòng ban:</span>
                                                    <span>{displayValue(item.approvedDepartmentName)}</span>

                                                    <span className='text-gray-500'>Thời gian:</span>
                                                    <span>{displayDate(item.approvedAt)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className='text-center p-8 text-gray-500'>Không có dữ liệu lịch sử</div>
                    )}
                </div>
            </CustomDialogContent>
        </CustomDialog>
    )
}
