import { useNavigate } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { PermissionGroupAddForm } from './form'
import { Main } from '~/layouts/main'
import { useEffect } from 'react'

export default function PermissionGroupAdd() {
    const t = useTrans()
    const navigate = useNavigate()

    // fix scroll
    useEffect(() => {
        const originalOverflow = document.body.style.overflow

        document.body.style.overflow = 'hidden'

        return () => {
            document.body.style.overflow = originalOverflow
        }
    }, [])

    return (
        <div className='flex flex-col h-screen overflow-hidden'>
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
            <Main className='flex-1 flex flex-col overflow-hidden pb-4 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <div className='flex items-center justify-between w-full shrink-0'>
                    <Breadcrumb paths={['Thiết lập', 'Thêm mới nhóm quyền']} />
                </div>
                <PermissionGroupAddForm
                    onSuccess={() => navigate('/permission-groups')}
                    onCancel={() => navigate('/permission-groups')}
                />
            </Main>
        </div>
    )
}
