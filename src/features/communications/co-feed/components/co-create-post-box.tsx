import { useNavigate } from 'react-router-dom'
import { CustomAvatar, CustomAvatarFallback } from '~/components/customs/cus-avatar'
import { usePermission } from '~/hooks/use-permissions'
import { useAuthStore } from '~/stores/auth.store'

export function CreatePostBox() {
    const navigate = useNavigate()
    const { info } = useAuthStore()
    const { canAdd } = usePermission()
    return (
        canAdd && (
            <div className='bg-white dark:bg-gray-800 rounded p-4 border border-gray-100 dark:border-gray-700 mb-3'>
                <div className='flex items-center gap-3'>
                    {/* User Avatar */}
                    <CustomAvatar src={info?.empImage} alt='User' className='w-10 h-10'>
                        <CustomAvatarFallback className='bg-blue-50 text-blue-600'>
                            {info?.empFirstName?.charAt(0)}
                        </CustomAvatarFallback>
                    </CustomAvatar>

                    {/* Input Box */}
                    <div
                        onClick={() => navigate('/communications-internal/create')}
                        className='flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full px-4 py-2.5 cursor-pointer transition-colors'
                    >
                        <span className='text-gray-500 dark:text-gray-400 text-sm'>
                            {info?.empFirstName} {info?.empLastName} ơi, bạn đang nghĩ gì thế?
                        </span>
                    </div>
                </div>
            </div>
        )
    )
}
