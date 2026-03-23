import { useNavigate } from 'react-router-dom'
import { useSidebar } from '~/components/customs/cus-sidebar'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { removeSessionAuth } from '~/utils/session'
import logo from '~/assets/imgs/logo.png'

export function NavUser() {
    const { isMobile, state } = useSidebar()
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const { openConfirm } = useDialogConfirmStore()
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
    return (
        <>
            <div className='flex items-center gap-2 transition-all duration-300 ease-in-out'>
                {(state === 'expanded' || isMobile) && (
                    <span className='text-[10px] text-gray-500 whitespace-nowrap overflow-hidden transition-all duration-300'>
                        Copyright © 2025 v0.0.2 by
                    </span>
                )}
                <img src={logo} alt='logo' className='w-12 object-contain' />
            </div>
        </>
    )
}
