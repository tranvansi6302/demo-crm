import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomPasswordInput } from '~/components/customs/cus-password-input'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { employeeApi } from '../../../hrm/employees/employee.api'
import LangText from '~/components/lang-text'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{16,}$/

// const changePasswordSchema = z
//     .object({
//         oldPassword: z.string().min(1, 'Mật khẩu cũ không được để trống'),
//         newPassword: z.string().min(6, 'Mật khẩu mới phải có ít nhất 6 ký tự'),
//         confirmNewPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới')
//     })
//     .refine((data) => data.newPassword === data.confirmNewPassword, {
//         message: 'Mật khẩu xác nhận không khớp',
//         path: ['confirmNewPassword']
//     })

export const changePasswordSchema = z
    .object({
        oldPassword: z.string().min(1, 'Mật khẩu cũ không được để trống'),

        newPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự'),

        confirmNewPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới')
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
        message: 'Mật khẩu xác nhận không khớp',
        path: ['confirmNewPassword']
    })

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

interface UserChangePasswordDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    userId: number | null
    userName?: string
    onCallback?: () => void
}

export function UserChangePasswordDialog({ open, onOpenChange, userId, userName, onCallback }: UserChangePasswordDialogProps) {
    const queryClient = useQueryClient()

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<ChangePasswordFormData>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            oldPassword: '',
            newPassword: '',
            confirmNewPassword: ''
        }
    })

    const changePasswordMutation = useMutation({
        mutationFn: (data: ChangePasswordFormData) => employeeApi.changePassword(userId as number, data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Đổi mật khẩu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['employees'] })
            reset()
            onOpenChange(false)
            onCallback?.()
        },
        onError: () => {
            toastError({
                keyLang: 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu cũ'
            })
        }
    })

    const onSubmit = (data: ChangePasswordFormData) => {
        if (!userId) return
        changePasswordMutation.mutate(data)
    }

    return (
        <WrapDialogForm
            width='700px'
            open={open}
            setOpen={onOpenChange}
            titleKey='Đổi mật khẩu'
            descriptionKey={`${userName ? 'Đổi mật khẩu cho người dùng: ' + userName : ''}`}
        >
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
                <div className='space-y-3'>
                    {/* Mật khẩu cũ */}
                    <div className='flex flex-col gap-1'>
                        <CustomLabel htmlFor='oldPassword' required>
                            Mật khẩu cũ
                        </CustomLabel>
                        <CustomPasswordInput
                            name='oldPassword'
                            control={control}
                            errors={errors}
                            hiddenRandom
                            placeholder='Nhập mật khẩu cũ'
                        />
                    </div>

                    {/* Mật khẩu mới */}
                    <div className='flex flex-col gap-1'>
                        <CustomLabel htmlFor='newPassword' required>
                            Mật khẩu mới
                        </CustomLabel>
                        <CustomPasswordInput
                            name='newPassword'
                            control={control}
                            errors={errors}
                            hiddenRandom
                            placeholder='Nhập mật khẩu mới (tối thiểu 6 ký tự)'
                        />
                    </div>

                    {/* Xác nhận mật khẩu mới */}
                    <div className='flex flex-col gap-1'>
                        <CustomLabel htmlFor='confirmNewPassword' required>
                            Xác nhận mật khẩu mới
                        </CustomLabel>
                        <CustomPasswordInput
                            name='confirmNewPassword'
                            control={control}
                            errors={errors}
                            hiddenRandom
                            placeholder='Nhập lại mật khẩu mới'
                        />
                    </div>
                </div>

                <div className='flex justify-end gap-2'>
                    <CustomButton
                        type='button'
                        mode='soft'
                        color={'error'}
                        onClick={() => {
                            reset()
                            onOpenChange(false)
                        }}
                    >
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                    <CustomButton type='submit' disabled={changePasswordMutation.isPending}>
                        {changePasswordMutation.isPending ? 'Đang lưu...' : 'Đổi mật khẩu'}
                    </CustomButton>
                </div>
            </form>
        </WrapDialogForm>
    )
}
