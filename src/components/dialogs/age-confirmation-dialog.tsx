import { CustomButton } from '~/components/customs/cus-button'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import LangText from '../lang-text'

interface AgeConfirmationDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
    onCancel: () => void
    age: number
}

export function AgeConfirmationDialog({ open, onOpenChange, onConfirm, onCancel, age }: AgeConfirmationDialogProps) {
    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            // If dialog is being closed, treat it as cancel
            onCancel()
        }
        onOpenChange(newOpen)
    }

    return (
        <WrapDialogForm open={open} setOpen={handleOpenChange} titleKey='Xác nhận tuổi nhân viên' width='500px'>
            <div className='space-y-4'>
                <div className='text-sm text-gray-600 dark:text-gray-400 space-y-2'>
                    <p>
                        Nhân viên này chỉ <span className='font-semibold text-red-600'>{age} tuổi</span>, chưa đủ 18 tuổi theo quy
                        định.
                    </p>
                    <p>Bạn có chắc chắn muốn tiếp tục với ngày sinh này không?</p>
                </div>

                <div className='flex justify-end gap-2 pt-2'>
                    <CustomButton onClick={onCancel} color='error' mode='soft'>
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                    <CustomButton onClick={onConfirm}>Xác nhận</CustomButton>
                </div>
            </div>
        </WrapDialogForm>
    )
}
