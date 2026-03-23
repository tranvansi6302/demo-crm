import { useQuery } from '@tanstack/react-query'
import { Key, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomLabel } from '~/components/customs/cus-label'
import { WrapDialogForm } from '~/components/wrap-dialog-form'

import { employeeApi } from '../../../hrm/employees/employee.api'
import { UserChangePasswordDialog } from '../sys-user-change-password'
import { UserResetPasswordDialog } from '../sys-user-reset-password'

interface UserViewDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    id: number | null
}

export function UserViewDialog({ open, onOpenChange, id }: UserViewDialogProps) {
    const [changePasswordOpen, setChangePasswordOpen] = useState(false)
    const [resetPasswordOpen, setResetPasswordOpen] = useState(false)

    const { data: employee } = useQuery({
        queryKey: ['employee', id],
        queryFn: () => employeeApi.getById(id as number),
        enabled: !!id && open
    })

    if (!employee) return null

    return (
        <>
            <WrapDialogForm
                width='800px'
                open={open}
                setOpen={onOpenChange}
                titleKey='Chi tiết người dùng'
                descriptionKey='Xem thông tin chi tiết tài khoản người dùng.'
            >
                <div className='flex gap-8'>
                    {/* Left - Avatar */}
                    <div className='w-36 shrink-0 flex flex-col items-center gap-3'>
                        <div className='size-32 rounded-full border-2 border-border overflow-hidden'>
                            <img
                                src={employee.empImage || '/placeholder-avatar.png'}
                                alt={employee.empFirstName}
                                className='size-full object-contain'
                                onError={(e) => {
                                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${employee.empFirstName}+${employee.empLastName}&background=random`
                                }}
                            />
                        </div>
                        <div className='text-center'>
                            <div className='font-bold text-lg'>{`${employee.empFirstName} ${employee.empLastName}`}</div>
                            <div className='text-sm text-muted-foreground'>{employee.empCode}</div>
                        </div>
                        <div
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                employee.isActived === 1
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                            }`}
                        >
                            {employee.isActived === 1 ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                        </div>
                    </div>

                    {/* Right - Info */}
                    <div className='flex-1 space-y-4'>
                        <div className='grid grid-cols-2 gap-4'>
                            <div className='space-y-1'>
                                <CustomLabel>Mã người dùng</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm font-medium'>{employee.empCode}</div>
                            </div>
                            <div className='space-y-1'>
                                <CustomLabel>Họ và tên</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm font-medium'>
                                    {`${employee.empFirstName} ${employee.empLastName}`}
                                </div>
                            </div>
                        </div>

                        <div className='grid grid-cols-2 gap-4'>
                            <div className='space-y-1'>
                                <CustomLabel>Email</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm'>{employee.empEmail}</div>
                            </div>
                            <div className='space-y-1'>
                                <CustomLabel>Số điện thoại</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm'>{employee.empTel || '--'}</div>
                            </div>
                        </div>

                        <div className='grid grid-cols-2 gap-4'>
                            <div className='space-y-1'>
                                <CustomLabel>Ngày sinh</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm'>
                                    {employee.empBirthday
                                        ? new Date(employee.empBirthday * 1000).toLocaleDateString('vi-VN')
                                        : '--'}
                                </div>
                            </div>
                            <div className='space-y-1'>
                                <CustomLabel>Giới tính</CustomLabel>
                                <div className='p-2 rounded-md bg-muted/50 text-sm'>{!employee.empGender ? 'Nam' : 'Nữ'}</div>
                            </div>
                        </div>

                        {/* Password Section */}
                        <div className='space-y-1 pt-2 border-t border-border'>
                            <CustomLabel>Mật khẩu</CustomLabel>
                            <div className='flex items-center justify-between p-2 rounded-md bg-muted/50'>
                                <span className='text-sm tracking-widest'>••••••••</span>
                                <div className='flex gap-1'>
                                    <CustomButton
                                        size='sm'
                                        mode='soft'
                                        color='info'
                                        onClick={() => setChangePasswordOpen(true)}
                                        title='Đổi mật khẩu'
                                        className='h-7 px-2'
                                    >
                                        <Key className='size-3.5' />
                                    </CustomButton>
                                    <CustomButton
                                        size='sm'
                                        mode='soft'
                                        color='warning'
                                        onClick={() => setResetPasswordOpen(true)}
                                        title='Reset mật khẩu'
                                        className='h-7 px-2'
                                    >
                                        <RotateCcw className='size-3.5' />
                                    </CustomButton>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='flex justify-end gap-2 mt-6'>
                    <CustomButton mode='soft' color='error' onClick={() => onOpenChange(false)}>
                        Đóng
                    </CustomButton>
                </div>
            </WrapDialogForm>

            {/* Nested Dialogs */}
            <UserChangePasswordDialog
                open={changePasswordOpen}
                onOpenChange={setChangePasswordOpen}
                userId={id}
                userName={`${employee.empFirstName} ${employee.empLastName}`}
            />

            <UserResetPasswordDialog
                open={resetPasswordOpen}
                onOpenChange={setResetPasswordOpen}
                userId={id}
                userName={`${employee.empFirstName} ${employee.empLastName}`}
            />
        </>
    )
}
