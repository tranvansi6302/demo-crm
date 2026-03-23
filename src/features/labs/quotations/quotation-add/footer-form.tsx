import { Save } from 'lucide-react'
import { Button } from '~/shadcn/button'

interface QuotationFooterProps {
    totalSelected: number
    totalPrice: number
    discount: number
    onBack?: () => void
    isSaving?: boolean
    saveFormId?: string
    onSaveAndAprroved?: () => void
}

export function QuotationFooter({
    saveFormId,
    totalSelected,
    onSaveAndAprroved,
    totalPrice,
    discount,
    setDiscount, // Thêm prop này để cập nhật giá trị
    onBack,
    isSaving,
    isView
}: QuotationFooterProps & { setDiscount: (val: number) => void; isView?: boolean }) {
    const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '')
        setDiscount(val ? parseInt(val) : 0)
    }

    return (
        <div className='shrink-0 border-t bg-white px-4 py-3 block md:hidden shadow-[0_-4px_10px_rgba(0,0,0,0.05)]'>
            {/* Top info */}
            <div className='flex items-start justify-between gap-4'>
                <div className='flex-1'>
                    <p className='text-[12px] text-muted-foreground mb-0.5'>
                        Đã chọn <span className='font-medium text-gray-900'>{totalSelected}</span> chỉ tiêu
                    </p>
                    <div className='flex flex-col'>
                        <p className='text-xl font-bold text-blue-600 leading-tight'>{totalPrice.toLocaleString('vi-VN')}đ</p>
                    </div>
                </div>

                {/* Ô nhập giảm giá */}
                <div className='flex flex-col items-end'>
                    <span className='text-[10px] font-bold uppercase mb-1'>Giảm giá</span>
                    <div className='flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1 focus-within:border-blue-500 focus-within:bg-white transition-all'>
                        <input
                            type='text'
                            inputMode='numeric'
                            disabled={isView}
                            className='w-20 text-right text-sm font-semibold bg-transparent outline-none'
                            placeholder='0'
                            value={discount === 0 ? '' : discount.toLocaleString('vi-VN')}
                            onChange={handleDiscountChange}
                        />
                        <span className='text-[10px] ml-1 text-gray-400 font-normal'>đ</span>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className='mt-4 flex items-center gap-3'>
                <Button variant='outline' className='h-8! rounded! border-gray-300 flex-1' onClick={onBack}>
                    Quay lại
                </Button>

                {onSaveAndAprroved && (
                    <Button className='h-8! rounded text-white bg-green-500! flex-1' onClick={onSaveAndAprroved}>
                        Lưu vào duyệt
                    </Button>
                )}

                <Button
                    type='submit'
                    form={saveFormId}
                    className='h-8! rounded! bg-primary text-white shadow-sm flex-1'
                    disabled={isSaving}
                >
                    {isSaving ? (
                        <div className='h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2' />
                    ) : (
                        <Save className='w-4 h-4 mr-2' />
                    )}
                    Lưu báo giá
                </Button>
            </div>
        </div>
    )
}
