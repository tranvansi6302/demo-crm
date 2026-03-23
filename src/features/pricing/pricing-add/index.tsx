import { Main } from '~/layouts/main'
import { Breadcrumb } from '~/components/bread-crumb'
import { useTrans } from '~/hooks/use-trans'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useQuery } from '@tanstack/react-query'
import AddPricingList from './add-pricing-list'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { useNavigate } from 'react-router-dom'
import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import { useMemo } from 'react'

export function AddPricing() {
    const t = useTrans()
    const navigate = useNavigate()

    // const { data: pricingQuery } = useQuery({
    //     queryKey: ['service-pricing-apply'],
    //     queryFn: () => customerServicesPricingApi.getAllApply({})
    // })

    const { data: catalogQuery } = useQuery({
        queryKey: ['service-catalog'],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                isActived: 1
            })
    })

    const displayServices = useMemo(() => {
        // if (pricingQuery && pricingQuery.length > 0) {
        //     return pricingQuery
        // }
        return catalogQuery ?? []
    }, [catalogQuery])

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100 % -55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className=''>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_CPN_TB_CATEGORY'), t('Thêm bảng giá')]} />
                        <ButtonsActionForm onCancel={() => navigate('/defines/pricing-catalog')} saveFormId='add-pricing-form' />
                    </div>

                    <AddPricingList services={displayServices ?? []} />
                </div>
            </Main>
        </div>
    )
}
