import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail, useSidebar } from '~/components/customs/cus-sidebar'
import { useLayout } from '~/contexts/layout-provider'
// import { AppTitle } from './app-title'
// import { sidebarData } from '~/config/mock-data'
import { useQuery } from '@tanstack/react-query'

import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import type { MenuCatalogResType } from '~/features/sys/sys-menu-catalog/menu-catalog.type'

import { NavUser } from '~/layouts/nav-user'
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'
import { NavGroup } from './nav-group'
import type { NavCollapsible, NavItem, NavLink } from './types'
// import { companyApi } from '~/features/category/cate-company/company.api'
import { MODE_APP } from '~/config/app.config'
import { companyApi } from '~/features/category/cate-company/company.api'
import iconIcoErp from '/ico-erp.png'
import iconIcoNewcenlab from '/ico.png'
import logoErp from '/logo-erp.png'
import { getIconByUrl } from '~/config/mock-data'
import { LayoutDashboard, Mail } from 'lucide-react'

export function AppSidebar() {
    const { collapsible, variant } = useLayout()
    const { info } = useAuthStore()

    const { state } = useSidebar()
    const isCollapsed = state === 'collapsed'

    // Fetch dynamic menu data
    const { data: menuData = [] } = useQuery({
        queryKey: ['menu-catalog-sidebar'],
        queryFn: menuCatalogApi.getAllNoParam
    })

    console.log('menuData', menuData)

    const { data: companyDetail } = useQuery({
        queryKey: ['company-detail'],
        queryFn: () => companyApi.getById(info?.companyId),
        enabled: !!info
    })

    const mapMenuToNavItem = (menu: MenuCatalogResType): NavItem => {
        const hasChildren = menu.menuCatalogChildren && menu.menuCatalogChildren.length > 0

        const baseItem = {
            title: menu.menuName,
            url: menu.menuLink || '#',
            icon: getIconByUrl(menu.menuLink)
        }

        if (hasChildren) {
            return {
                ...baseItem,
                items: menu.menuCatalogChildren.map((child) => ({
                    title: child.menuName,
                    url: child.menuLink || '#',
                    icon: getIconByUrl(child.menuLink)
                }))
            } as NavCollapsible
        }

        return baseItem as NavLink
    }

    const navGroups = [
        {
            title: '',
            items: menuData.map(mapMenuToNavItem)
        }
    ]

    return (
        <Sidebar collapsible={collapsible} variant={variant}>
            <SidebarHeader>
                <div
                    className={cn(
                        'flex   items-end gap-2 mt-2 justify-center ',
                        isCollapsed ? 'justify-center' : 'justify-start',
                        MODE_APP === 'newcenlab' ? 'h-[50px]' : 'h-[25px]'
                    )}
                >
                    {!isCollapsed ? (
                        <img
                            className='w-full text-left h-full object-contain px-1'
                            src={MODE_APP === 'newcenlab' ? companyDetail?.image : logoErp}
                            alt='logo'
                        />
                    ) : (
                        <img
                            className='w-full text-left h-full object-contain px-1'
                            src={MODE_APP === 'newcenlab' ? iconIcoNewcenlab : iconIcoErp}
                            alt='logo'
                        />
                    )}

                    {/* <h2 className={`${isCollapsed ? 'text-xs' : 'text-xl'} font-bold text-blue-500 dark:text-white`}>ERP</h2> */}
                </div>
            </SidebarHeader>
            <SidebarContent>
                {navGroups.map((navGroup) => (
                    <NavGroup key={navGroup.title} title={navGroup.title} items={navGroup.items} />
                ))}
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
