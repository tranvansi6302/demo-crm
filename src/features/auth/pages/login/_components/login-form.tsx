import { useForm } from 'react-hook-form'
import { CustomForm } from '~/components/customs/cus-form'
import { PasswordInput } from '~/components/password-input'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Info, Lock } from 'lucide-react'
import { CustomDialogFooter } from '~/components/customs/cus-dialog'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import LangText from '~/components/lang-text'
import { authApi } from '~/features/auth/apis/auth.api'
import { loginSchema } from '~/features/auth/auth.schema'
import type { LoginRequest } from '~/features/auth/auth.type'

import { useState } from 'react'
import { WrapDialogForm } from '~/components/wrap-dialog-form'

import { useTrans } from '~/hooks/use-trans'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'
import { getSessionAuth, setSessionAuth } from '~/utils/session'
import { hrUserApi } from '~/features/sys/sys-users/hr-user.api'

export function LoginForm({ className }: { className: string }) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [openDialog, setOpenDialog] = useState(false)
    const { setInfo } = useAuthStore()
    const t = useTrans()

    const formLogin = useForm({
        defaultValues: {
            empCode: '',
            password: ''
        },
        resolver: zodResolver(loginSchema())
    })

    // Call api login
    const loginMutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: async (data) => {
            toastSuccess({ keyLang: 'ERP_LOGIN_SUCCESS_TOAST' })
            setSessionAuth(data)
            // Gọi API getUserDetail với data.id từ response login
            const userDetail = await hrUserApi.getById(data?.id ?? getSessionAuth()?.id ?? 0)
            setInfo(userDetail)
            // clear all cache
            queryClient.clear()

            navigate('/welcome')
        }
    })

    const handleSubmit = async (data: LoginRequest) => {
        try {
            const finalDataTrim = {
                ...data,
                empCode: data.empCode.trim(),
                password: data.password.trim()
            }
            loginMutation.mutate(finalDataTrim)
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <>
            <WrapDialogForm open={openDialog} setOpen={setOpenDialog} titleKey='Quên mật khẩu'>
                <div className='flex flex-col items-center justify-center gap-4 py-4'>
                    <div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
                        <Info className='h-6 w-6 text-blue-600' />
                    </div>
                    <div className='text-center'>
                        <p className='text-sm text-gray-500'>Vui lòng liên hệ quản trị viên để được cấp lại mật khẩu</p>
                    </div>
                </div>
                <CustomDialogFooter className='sm:justify-center'>
                    <CustomButton type='button' onClick={() => setOpenDialog(false)}>
                        <LangText langKey='Đã hiểu' />
                    </CustomButton>
                </CustomDialogFooter>
            </WrapDialogForm>
            <CustomForm {...formLogin}>
                <form className={cn('grid gap-3', className)} onSubmit={formLogin.handleSubmit(handleSubmit)}>
                    <div className='flex flex-col gap-1'>
                        <CustomLabel htmlFor='email' className='text-sm font-medium' required>
                            <LangText langKey='Tài khoản' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('Nhập tài khoản')}
                            name='empCode'
                            register={formLogin.register}
                            errors={formLogin.formState.errors}
                        />
                    </div>
                    <div className='flex flex-col gap-1'>
                        <CustomLabel htmlFor='password' className='text-sm font-medium' required>
                            <LangText langKey='ERP_LOG_FO_PASS_LB' />
                        </CustomLabel>
                        <PasswordInput
                            placeholder={t('ERP_LOG_FO_PASS_PL')}
                            name='password'
                            register={formLogin.register}
                            errors={formLogin.formState.errors}
                        />
                    </div>
                    <button
                        type='button'
                        onClick={() => setOpenDialog(true)}
                        className='flex text-sm cursor-pointer justify-end gap-2 text-gray-600 hover:text-gray-900'
                    >
                        <Lock className='h-4 w-4' />
                        <LangText langKey='ERP_LOG_FORGOT_PASS_TE' />
                    </button>
                    <CustomButton type='submit' className='mt-2' isLoading={loginMutation.isPending}>
                        {loginMutation.isPending ? t('ERP_LOG_LOADING_BTN') : t('ERP_LOG_BTN')}
                    </CustomButton>

                    {/* <div className='relative my-2'>
                        <div className='absolute inset-0 flex items-center'>
                            <span className='w-full border-t' />
                        </div>
                    </div> */}
                </form>
            </CustomForm>
        </>
    )
}
