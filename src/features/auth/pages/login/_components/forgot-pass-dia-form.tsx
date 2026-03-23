import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialogClose, CustomDialogFooter } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import LangText from '~/components/lang-text'
import { forgotPassSchema } from '~/features/auth/auth.schema'
import { toastSuccess } from '~/libs/toast.lib'

export function ForgotPassDialogForm() {
    const formForgotPass = useForm({
        mode: 'onChange',
        defaultValues: {
            emEmail: ''
        },
        resolver: zodResolver(forgotPassSchema())
    })

    const onSubmit = (data: { emEmail: string }) => {
        console.log('Forgot Password Submit:', data)
        // Here you would call the API
        // await authApi.forgotPassword(data)
        toastSuccess({
            keyLang: 'Thành công! Vui lòng kiểm tra email của bạn'
        })

        console.log(data)
    }

    return (
        <form onSubmit={formForgotPass.handleSubmit(onSubmit)}>
            <div className='grid gap-2'>
                <CustomLabel htmlFor='emEmail' className='text-sm font-medium' required>
                    Email
                </CustomLabel>
                <CustomInput
                    placeholder='Nhập địa chỉ email'
                    name='emEmail'
                    register={formForgotPass.register}
                    errors={formForgotPass.formState.errors}
                />
            </div>
            <CustomDialogFooter>
                <CustomDialogClose asChild>
                    <CustomButton mode='outline'>
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                </CustomDialogClose>

                <CustomButton type='submit'>Xác nhận</CustomButton>
            </CustomDialogFooter>
        </form>
    )
}
