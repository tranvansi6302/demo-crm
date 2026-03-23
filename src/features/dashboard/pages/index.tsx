import { useEffect, useState } from 'react'
import welcome from '~/assets/bgs/welcome.png'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { useAuthStore } from '~/stores/auth.store'

export function Welcome() {
    const t = useTrans()
    const { info } = useAuthStore()
    const [currentTime, setCurrentTime] = useState(new Date())

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date())
        }, 1000)

        return () => clearInterval(timer)
    }, [])

    const getGreeting = () => {
        const hour = currentTime.getHours()
        if (hour < 12) return 'Chào buổi sáng'
        if (hour < 18) return 'Chào buổi chiều'
        return 'Chào buổi tối'
    }

    const formatDate = (date: Date) => {
        const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
        const day = days[date.getDay()]
        const dateNum = date.getDate().toString().padStart(2, '0')
        const month = (date.getMonth() + 1).toString().padStart(2, '0')
        const year = date.getFullYear()
        return `${day}, ${dateNum}/${month}/${year}`
    }

    const formatTime = (date: Date) => {
        const hours = date.getHours().toString().padStart(2, '0')
        const minutes = date.getMinutes().toString().padStart(2, '0')
        const seconds = date.getSeconds().toString().padStart(2, '0')
        return `${hours}:${minutes}:${seconds}`
    }

    return (
        <div>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main fixed>
                <div className='h-svh bg-white dark:bg-slate-900'>
                    <div className='m-auto flex h-[80%] w-full flex-col items-center justify-center gap-8 px-4'>
                        <img className='w-[300px] ' src={welcome} alt='welcome' />

                        {/* Welcome Message */}
                        <div className='text-center space-y-3 max-w-4xl'>
                            <h1 className='text-4xl font-bold text-gray-800 dark:text-gray-50 leading-tight text-balance'>
                                {getGreeting()}, {info?.empFirstName + ' ' + info?.empLastName || 'Người dùng'}!
                            </h1>
                            <p className='text-xl text-gray-700 dark:text-gray-300 font-medium'>
                                Chào mừng bạn quay trở lại với hệ thống CRM, Chúc bạn một ngày tốt lành!
                            </p>
                        </div>
                        {/* Time Display */}
                        <div className='text-center space-y-2'>
                            <p className='text-4xl font-bold text-gray-500 dark:text-gray-50 tabular-nums tracking-tight'>
                                {formatTime(currentTime)}
                            </p>
                            <p className='text-lg text-gray-500 dark:text-gray-300 font-medium'>{formatDate(currentTime)}</p>
                        </div>

                        {/* <MiniCheckActionNew /> */}
                    </div>
                </div>
            </Main>
        </div>
    )
}
