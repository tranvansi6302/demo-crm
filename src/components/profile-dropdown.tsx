import { Link, useNavigate } from 'react-router-dom'
import { toastSuccess } from '~/libs/toast.lib'
import { Avatar, AvatarFallback, AvatarImage } from '~/shadcn/avatar'
import { useAuthStore } from '~/stores/auth.store'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { removeSessionAuth } from '~/utils/session'
import { CustomButton } from './customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuGroup,
    CustomDropdownMenuItem,
    CustomDropdownMenuLabel,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from './customs/cus-dropdown-menu'
import LangText from './lang-text'
import { UserChangePasswordDialog } from '~/features/sys/sys-users/sys-user-change-password'
import { useEffect, useState } from 'react'

export function ProfileDropdown() {
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const { openConfirm } = useDialogConfirmStore()

    const [open, setOpen] = useState(false)
    const [confirmChangePass, setConfirmChangePass] = useState(false)

    const handleLogout = () => {
        openConfirm({
            title: 'ERP_DIA_LOGOUT_TITLE',
            description: 'ERP_DIA_LOGOUT_DESC_TX',
            actionText: 'ERP_DIA_LOGOUT_BTN',
            cancelText: 'ERP_DIA_LOGOUT_CANCEL_BTN',
            onConfirm: () => {
                removeSessionAuth()
                navigate('/login')
                toastSuccess({
                    keyLang: 'ERP_LOGOUT_BTN_SUCCESS_TOAST'
                })
            }
        })
    }

    useEffect(() => {
        if (!confirmChangePass) return

        const timer = setTimeout(() => {
            openConfirm({
                title: 'Đổi mật khẩu thành công',
                description: (
                    <div>
                        <strong className='text-destructive'>Mật khẩu đã được thay đổi!</strong>. Bạn có muốn đăng xuất ngay bây
                        giờ để đăng nhập với mật khẩu mới không?
                    </div>
                ),
                onConfirm: () => {
                    removeSessionAuth()
                    navigate('/login')
                    toastSuccess({
                        keyLang: 'ERP_LOGOUT_BTN_SUCCESS_TOAST'
                    })
                }
            })
        }, 400) // 0.4s

        return () => clearTimeout(timer)
    }, [confirmChangePass])

    const handleChangePassSuccess = () => {
        setConfirmChangePass(true)
    }

    return (
        <>
            <UserChangePasswordDialog open={open} onOpenChange={setOpen} userId={info?.id} onCallback={handleChangePassSuccess} />
            <CustomDropdownMenu modal={false}>
                <CustomDropdownMenuTrigger asChild>
                    <CustomButton mode='outline' className='relative h-8 w-8 rounded-full border-none'>
                        <Avatar className='h-6 w-6'>
                            <AvatarImage src={info?.empImage} alt='@shadcn' />
                            <AvatarFallback>{info?.empFirstName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </CustomButton>
                </CustomDropdownMenuTrigger>
                <CustomDropdownMenuContent className='w-56' align='end' forceMount>
                    <CustomDropdownMenuLabel className='font-normal'>
                        <div className='flex flex-col gap-1.5'>
                            <p className='text-sm leading-none font-medium'>
                                {info?.empFirstName} {info?.empLastName}
                            </p>
                            <p className='text-muted-foreground text-xs leading-none'>{info?.empEmail}</p>
                        </div>
                    </CustomDropdownMenuLabel>
                    <CustomDropdownMenuSeparator />
                    <CustomDropdownMenuGroup>
                        <CustomDropdownMenuItem asChild>
                            <span onClick={() => setOpen(true)}>Thay đổi mật khẩu</span>
                        </CustomDropdownMenuItem>

                        <CustomDropdownMenuItem asChild>
                            <Link to={`/update-info/${info?.id}`}>Thay đổi thông tin</Link>
                        </CustomDropdownMenuItem>
                    </CustomDropdownMenuGroup>
                    <CustomDropdownMenuSeparator />
                    <CustomDropdownMenuItem onClick={handleLogout} variant='destructive'>
                        <LangText langKey='ERP_LOGOUT_BTN' />
                    </CustomDropdownMenuItem>
                </CustomDropdownMenuContent>
            </CustomDropdownMenu>
        </>
    )
}
