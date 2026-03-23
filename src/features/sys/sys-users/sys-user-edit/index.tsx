import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomPasswordInput } from '~/components/customs/cus-password-input'
import LangText from '~/components/lang-text'
import { WrapDialogForm } from '~/components/wrap-dialog-form'
import { toastSuccess } from '~/libs/toast.lib'
import { employeeApi } from '../../../hrm/employees/employee.api'

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{16,}$/

export const userEditSchema = z.object({
    empPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự')
})

type UserEditFormData = z.infer<typeof userEditSchema>

interface UserEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    id: number | null
}

export function UserEditDialog({ open, onOpenChange, id }: UserEditDialogProps) {
    const queryClient = useQueryClient()

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm<UserEditFormData>({
        resolver: zodResolver(userEditSchema),
        defaultValues: {
            empPassword: ''
        }
    })

    const { data: employee } = useQuery({
        queryKey: ['employee', id],
        queryFn: () => employeeApi.getById(id as number),
        enabled: !!id && open
    })

    useEffect(() => {
        if (employee) {
            reset({
                empPassword: '' // Don't show password
            })
        }
    }, [employee, reset])

    const updateUserMutation = useMutation({
        mutationFn: (data: any) => employeeApi.update(id as number, data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật mật khẩu thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['employees-disabled'] })
            queryClient.invalidateQueries({ queryKey: ['employee', id] })
            onOpenChange(false)
        }
    })

    const onSubmit = (data: UserEditFormData) => {
        if (!id) return

        const payload: any = {
            // Update password only if provided
            ...(data.empPassword ? { password: data.empPassword } : {})
        }

        updateUserMutation.mutate(payload)
    }

    return (
        <WrapDialogForm
            width='600px'
            open={open}
            setOpen={onOpenChange}
            titleKey='Thay đổi mật khẩu'
            descriptionKey='Thay đổi mật khẩu người dùng. Thay đổi sẽ có hiệu lực ngay sau khi lưu.'
        >
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
                <div className='flex gap-8'>
                    {/* Right - Form Fields */}
                    <div className='flex-1 space-y-3'>
                        {/* Mã nhân viên */}
                        {/* <div className='flex flex-col gap-1'>
                            <CustomLabel htmlFor='empCode' required>
                                Mã người dùng
                            </CustomLabel>
                            <CustomInput
                                disabled
                                name='empCode'
                                register={register}
                                errors={errors}
                                placeholder='Nhập mã người dùng'
                            />
                        </div> */}

                        {/* Mật khẩu */}
                        <div className='flex flex-col gap-1'>
                            <CustomLabel htmlFor='empPassword'>
                                Mật khẩu
                                {/* (Để trống nếu không đổi) */}
                            </CustomLabel>
                            <CustomPasswordInput
                                name='empPassword'
                                control={control}
                                hiddenRandom
                                errors={errors}
                                placeholder='Nhập mật khẩu mới'
                            />
                        </div>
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
                    <CustomButton type='submit' disabled={updateUserMutation.isPending}>
                        {updateUserMutation.isPending ? 'Đang lưu...' : 'Lưu'}
                    </CustomButton>
                </div>
            </form>
        </WrapDialogForm>
    )
}
