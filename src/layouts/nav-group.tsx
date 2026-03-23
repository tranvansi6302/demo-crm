import { type ReactNode } from 'react'

import { ChevronRight, Folder, FolderOpen } from 'lucide-react'
import { CustomCollapsible, CustomCollapsibleContent, CustomCollapsibleTrigger } from '~/components/customs/cus-collapsible'
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar
} from '~/components/customs/cus-sidebar'
import { CustomBadge } from '~/components/customs/cus-badge'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuLabel,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import { type NavCollapsible, type NavItem, type NavLink, type NavGroup as NavGroupProps } from './types'
import { useLocation } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useLayout } from '~/contexts/layout-provider'

export function NavGroup({ title, items }: NavGroupProps) {
    const { state, isMobile } = useSidebar()
    const { menuMode } = useLayout()
    const location = useLocation()
    const href = location.pathname + location.search

    return (
        <SidebarGroup>
            {title && <SidebarGroupLabel>{title}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => {
                    const key = `${item.title}-${item.url}`

                    // If horizontal mode and item has children, render as simple link (children will be in header)
                    const isSpecialCase = item.title === 'Quy trình kiểm nghiệm'

                    if (menuMode === 'horizontal' && item.items && !isSpecialCase) {
                        return <SidebarMenuLink key={key} item={item as unknown as NavLink} href={href} />
                    }

                    if (!item.items) return <SidebarMenuLink key={key} item={item} href={href} />

                    if (state === 'collapsed' && !isMobile)
                        return <SidebarMenuCollapsedDropdown key={key} item={item} href={href} />

                    return <SidebarMenuCollapsible key={key} item={item} href={href} />
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}

function NavBadge({ children }: { children: ReactNode }) {
    return <CustomBadge className='rounded-full px-1 py-0 text-xs'>{children}</CustomBadge>
}

function SidebarMenuLink({ item, href }: { item: NavLink; href: string }) {
    const { setOpenMobile } = useSidebar()
    const isActive = checkIsActive(href, item)
    const Icon = item.icon

    return (
        <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                <Link to={item.url} onClick={() => setOpenMobile(false)}>
                    {Icon && <Icon />}
                    <span>{item.title}</span>
                    {item.badge && <NavBadge>{item.badge}</NavBadge>}
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    )
}

function SidebarMenuCollapsible({ item, href }: { item: NavCollapsible; href: string }) {
    const { setOpenMobile } = useSidebar()
    const isActive = checkIsActive(href, item, true)
    const Icon = item.icon

    return (
        <CustomCollapsible asChild defaultOpen={isActive} className='group/collapsible'>
            <SidebarMenuItem>
                <CustomCollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                        {Icon && <Icon />}
                        <span>{item.title}</span>
                        {item.badge && <NavBadge>{item.badge}</NavBadge>}
                        <ChevronRight className='ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 rtl:rotate-180' />
                    </SidebarMenuButton>
                </CustomCollapsibleTrigger>
                <CustomCollapsibleContent className='CollapsibleContent'>
                    <SidebarMenuSub>
                        {item.items.map((subItem) => {
                            const isSubActive = checkIsActive(href, subItem)
                            const SubIcon = subItem.icon

                            return (
                                <SidebarMenuSubItem key={subItem.title}>
                                    <SidebarMenuSubButton asChild isActive={isSubActive}>
                                        <Link to={subItem.url} onClick={() => setOpenMobile(false)}>
                                            {/* {subItem.icon && (isSubActive ? <FolderOpen /> : <Folder />)} */}
                                            {SubIcon && <SubIcon className='h-4 w-4' />}

                                            <span>{subItem.title}</span>
                                            {subItem.badge && <NavBadge>{subItem.badge}</NavBadge>}
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            )
                        })}
                    </SidebarMenuSub>
                </CustomCollapsibleContent>
            </SidebarMenuItem>
        </CustomCollapsible>
    )
}

function SidebarMenuCollapsedDropdown({ item, href }: { item: NavCollapsible; href: string }) {
    const isActive = checkIsActive(href, item)
    const Icon = item.icon

    return (
        <SidebarMenuItem>
            <CustomDropdownMenu>
                <CustomDropdownMenuTrigger asChild>
                    <SidebarMenuButton tooltip={item.title} isActive={isActive}>
                        {Icon && <Icon />}
                        <span>{item.title}</span>
                        {item.badge && <NavBadge>{item.badge}</NavBadge>}
                        <ChevronRight className='ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                    </SidebarMenuButton>
                </CustomDropdownMenuTrigger>
                <CustomDropdownMenuContent side='right' align='start' sideOffset={4}>
                    <CustomDropdownMenuLabel>
                        {item.title} {item.badge ? `(${item.badge})` : ''}
                    </CustomDropdownMenuLabel>
                    <CustomDropdownMenuSeparator />
                    {item.items.map((sub) => {
                        const isSubActive = checkIsActive(href, sub)
                        const IconSub = sub.icon

                        return (
                            <CustomDropdownMenuItem key={`${sub.title}-${sub.url}`} asChild>
                                <Link to={sub.url} className={`${isSubActive ? 'bg-secondary' : ''}`}>
                                    {IconSub && <IconSub />}
                                    <span className='max-w-52 text-wrap'>{sub.title}</span>
                                    {sub.badge && <span className='ms-auto text-xs'>{sub.badge}</span>}
                                </Link>
                            </CustomDropdownMenuItem>
                        )
                    })}
                </CustomDropdownMenuContent>
            </CustomDropdownMenu>
        </SidebarMenuItem>
    )
}

function checkIsActive(href: string, item: NavItem, mainNav = false) {
    return (
        href === item.url || // /endpint?search=param
        href.split('?')[0] === item.url || // endpoint
        !!item?.items?.filter((i) => i.url === href).length || // if child nav is active
        (mainNav && href.split('/')[1] !== '' && href.split('/')[1] === item?.url?.split('/')[1])
    )
}
