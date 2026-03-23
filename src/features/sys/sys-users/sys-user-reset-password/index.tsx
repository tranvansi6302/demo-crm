import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { CustomButton } from '~/components/customs/cus-button'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { employeeApi } from '../../../hrm/employees/employee.api'
import LangText from '~/components/lang-text'

interface UserResetPasswordDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    userId: number | null
    userName: string
}

export function UserResetPasswordDialog({ open, onOpenChange, userId, userName }: UserResetPasswordDialogProps) {
    const queryClient = useQueryClient()
    const [showSuccess, setShowSuccess] = useState(false)

    const resetPasswordMutation = useMutation({
        mutationFn: () => employeeApi.resetPassword(userId as number),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Reset mật khẩu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['employees'] })
            setShowSuccess(true)
        },
        onError: () => {
            toastError({
                keyLang: 'Reset mật khẩu thất bại'
            })
        }
    })

    const handleReset = () => {
        if (!userId) return
        resetPasswordMutation.mutate()
    }

    const handleClose = () => {
        setShowSuccess(false)
        onOpenChange(false)
    }

    if (showSuccess) {
        return (
            <WrapDialogForm width='500px' open={open} setOpen={handleClose} title='Reset mật khẩu thành công'>
                <div className='flex flex-col items-center gap-4 py-4'>
                    <CheckCircle2 className='w-16 h-16 text-green-500' />
                    <div className='text-center space-y-2'>
                        <p className='text-lg font-medium'>Mật khẩu đã được reset thành công!</p>
                        <p className='text-sm text-gray-600'>
                            Mật khẩu mới đã được gửi đến email của người dùng <strong>{userName}</strong>.
                        </p>
                        <p className='text-sm text-gray-600'>Vui lòng kiểm tra hộp thư để lấy mật khẩu mới.</p>
                    </div>
                </div>

                <div className='flex justify-end'>
                    <CustomButton onClick={handleClose}>Đóng</CustomButton>
                </div>
            </WrapDialogForm>
        )
    }

    return (
        <WrapDialogForm
            width='550px'
            open={open}
            setOpen={onOpenChange}
            titleKey='Xác nhận reset mật khẩu'
            descriptionKey={`Bạn có chắc chắn muốn reset mật khẩu cho người dùng: ${userName}?`}
        >
            <div className='space-y-4'>
                <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                    <p className='text-sm text-yellow-800'>
                        <strong>Lưu ý:</strong> Mật khẩu mới sẽ được tạo tự động và gửi đến email của người dùng. Người dùng sẽ
                        cần sử dụng mật khẩu mới để đăng nhập.
                    </p>
                </div>

                <div className='flex justify-end gap-2'>
                    <CustomButton type='button' mode='soft' color={'error'} onClick={() => onOpenChange(false)}>
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                    <CustomButton onClick={handleReset} disabled={resetPasswordMutation.isPending} color='warning'>
                        {resetPasswordMutation.isPending ? 'Đang xử lý...' : 'Xác nhận reset'}
                    </CustomButton>
                </div>
            </div>
        </WrapDialogForm>
    )
}
