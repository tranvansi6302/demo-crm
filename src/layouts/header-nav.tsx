// import { ChevronDown, Folder, MoreHorizontal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLayout } from '~/contexts/layout-provider'
// import { sidebarData } from '~/config/mock-data'
import { useQuery } from '@tanstack/react-query'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import type { MenuCatalogResType } from '~/features/sys/sys-menu-catalog/menu-catalog.type'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { cn } from '~/utils/cns'
import type { NavItem } from './types'
import { getIconByUrl } from '~/config/mock-data'
import { ChevronDown, Folder } from 'lucide-react'

const HIDDEN_LINK = '/labs/returns/results-final'

// Helper to map MenuCatalogResType to NavItem
const mapToNavItem = (menu: MenuCatalogResType): NavItem => {
    return {
        title: menu.menuName,
        url: menu.menuLink || '#',
        icon: Folder, // Default icon
        items: menu.menuCatalogChildren?.length > 0 ? menu.menuCatalogChildren.map(mapToNavItem) : undefined
    } as NavItem
}

export function HeaderNav() {
    const { menuMode } = useLayout()
    const location = useLocation()
    const href = location.pathname + location.search
    const navRef = useRef<HTMLDivElement>(null)
    const [visibleItems, setVisibleItems] = useState<NavItem[]>([])
    const [hiddenItems, setHiddenItems] = useState<NavItem[]>([])

    // Fetch dynamic menu data
    const { data: menuData = [] } = useQuery({
        queryKey: ['menu-catalog-header'],
        queryFn: menuCatalogApi.getAllNoParam,
        enabled: menuMode === 'horizontal'
    })


    // Find the active parent menu item
    const activeParent = useMemo(() => {
        return menuData.find((item) => {
            const matchingParent = item.menuLink === href || href.split('?')[0] === item.menuLink
            if (matchingParent) return true

            if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                return item.menuCatalogChildren.some((child) => {
                    const childMatch = child.menuLink === href || href.split('?')[0] === child.menuLink
                    if (childMatch) return true
                    // Check deeper if needed
                    if (
                        child.menuCatalogChildren?.some(
                            (grandChild) => grandChild.menuLink === href || href.split('?')[0] === grandChild.menuLink
                        )
                    )
                        return true
                    return false
                })
            }
            return false
        })
    }, [menuData, href])

    const activeChild = useMemo(() => {
        if (!activeParent || !activeParent.menuCatalogChildren) return null
        return activeParent.menuCatalogChildren.find((child) => {
            const childMatch = child.menuLink === href || href.split('?')[0] === child.menuLink
            if (childMatch) return true
            // Check deeper if needed
            if (
                child.menuCatalogChildren?.some(
                    (grandChild) => grandChild.menuLink === href || href.split('?')[0] === grandChild.menuLink
                )
            )
                return true
            return false
        })
    }, [activeParent, href])

    const hasLevel3 = useMemo(() => {
        return activeChild && activeChild.menuCatalogChildren && activeChild.menuCatalogChildren.length > 0
    }, [activeChild])

    const allItems = useMemo(() => {
        let items: NavItem[] = []

        // Lấy danh sách items ban đầu dựa trên level
        if (hasLevel3 && activeChild) {
            items = activeChild.menuCatalogChildren.map(mapToNavItem)
        } else if (activeParent && activeParent.menuCatalogChildren) {
            items = activeParent.menuCatalogChildren.map(mapToNavItem)
        }

        // Kiểm tra xem link đặc biệt có đang active hay không
        const isSpecialPathActive = href.split('?')[0] === HIDDEN_LINK

        if (isSpecialPathActive) {
            // Nếu đang ở 'Duyệt kết quả', chỉ giữ lại duy nhất chính nó
            return items.filter((item) => item.url === HIDDEN_LINK)
        }

        // Nếu không, trả về toàn bộ (hoặc lọc bỏ HIDDEN_LINK nếu bạn muốn
        // link đó chỉ xuất hiện khi nó active - tùy logic nghiệp vụ của bạn)
        return items
    }, [activeParent, activeChild, hasLevel3, href])

    // Calculate visible and hidden items based on available width
    useEffect(() => {
        const calculateVisibleItems = () => {
            if (!navRef.current) return

            const containerWidth = navRef.current.offsetWidth
            const moreButtonWidth = 120 // Approximate width of "More" button
            let totalWidth = 0
            let visibleCount = 0

            // Create temporary elements to measure width
            const tempContainer = document.createElement('div')
            tempContainer.style.position = 'absolute'
            tempContainer.style.visibility = 'hidden'
            tempContainer.style.display = 'flex'
            document.body.appendChild(tempContainer)

            for (let i = 0; i < allItems.length; i++) {
                const item = allItems[i]
                const tempLink = document.createElement('div')
                tempLink.className = 'flex h-6 items-center gap-2 rounded-md px-2 text-sm font-medium whitespace-nowrap'
                tempLink.innerHTML = `
                    ${item.icon ? '<span class="size-4"></span>' : ''}
                    <span>${item.title}</span>
                `
                tempContainer.appendChild(tempLink)
                const itemWidth = tempLink.offsetWidth + 4 // Add gap

                if (totalWidth + itemWidth + moreButtonWidth < containerWidth) {
                    totalWidth += itemWidth
                    visibleCount++
                } else {
                    break
                }
            }

            document.body.removeChild(tempContainer)

            // If all items fit, show all
            if (visibleCount === allItems.length) {
                setVisibleItems(allItems)
                setHiddenItems([])
            } else {
                setVisibleItems(allItems.slice(0, Math.max(1, visibleCount)))
                setHiddenItems(allItems.slice(Math.max(1, visibleCount)))
            }
        }

        calculateVisibleItems()
        window.addEventListener('resize', calculateVisibleItems)
        return () => window.removeEventListener('resize', calculateVisibleItems)
    }, [allItems])

    // Only show in horizontal mode
    if (menuMode !== 'horizontal') return null

    // If no active parent with children, don't show anything
    if (!activeParent || !activeParent.menuCatalogChildren || activeParent.menuCatalogChildren.length === 0) return null

    if (!hasLevel3 && (activeParent.menuName === 'Quy trình kiểm nghiệm' || href.includes('labs/quotations'))) {
        return null
    }

    return (
        <nav ref={navRef} className='border-b border-gray-200 flex items-center gap-1  px-2 dark:border-gray-800 pt-[2px]'>
            {visibleItems
                ?.filter((fil) => fil.url !== HIDDEN_LINK)
                .map((item: NavItem, index) => {
                    const isActive = href === item.url || href.split('?')[0] === item.url
                    const key = `${item.title}-${item.url}-${index}`
                    const IconMain = getIconByUrl(item.url)

                    if (item.items && item.items.length > 0) {
                        return (
                            <DropdownMenu key={key}>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        className={cn(
                                            'flex h-8 items-center gap-2 px-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2',
                                            isActive
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-muted-foreground hover:text-foreground'
                                        )}
                                    >
                                        {/* {item.icon &&
                                        (isActive ? (
                                            <FolderOpen className='size-4 shrink-0' />
                                        ) : (
                                            <Folder className='size-4 shrink-0' />
                                        ))} */}
                                        <IconMain />

                                        <span className='truncate'>{item.title}</span>
                                        <ChevronDown className='size-3 opacity-50' />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align='start'>
                                    {item.items.map((subItem, subIndex) => {
                                        const isSubActive = href === subItem.url || href.split('?')[0] === subItem.url
                                        const Icon = getIconByUrl(item.url)

                                        return (
                                            <DropdownMenuItem key={`${subItem.title}-${subItem.url}-${subIndex}`} asChild>
                                                <Link
                                                    to={subItem.url || '#'}
                                                    className={cn(
                                                        'flex items-center gap-2 cursor-pointer',
                                                        isSubActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                                                    )}
                                                >
                                                    {/* {subItem.icon &&
                                                    (isSubActive ? (
                                                        <FolderOpen className='size-4' />
                                                    ) : (
                                                        <Folder className='size-4' />
                                                    ))} */}

                                                    <Icon />

                                                    <span>{subItem.title}</span>
                                                </Link>
                                            </DropdownMenuItem>
                                        )
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )
                    }

                    return (
                        <Link
                            key={key}
                            to={item.url || '#'}
                            className={cn(
                                'flex h-8 items-center gap-2 px-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2',
                                isActive
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            )}
                        >
                            {/* {item.icon &&
                            (isActive ? <FolderOpen className='size-4 shrink-0' /> : <Folder className='size-4 shrink-0' />)} */}

                            <IconMain size={13} />

                            <span className='truncate'>{item.title}</span>
                            {item.badge && (
                                <span className='ml-auto rounded-full bg-sidebar-accent/50 px-1.5 py-0.5 text-xs font-medium tabular-nums'>
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    )
                })}

            {hiddenItems.length > 0 && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className={cn(
                                'flex h-8 items-center gap-1 px-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2 border-transparent',
                                'text-muted-foreground hover:text-foreground'
                            )}
                        >
                            <MoreHorizontal className='size-4' />
                            <span>Xem thêm</span>
                            <ChevronDown className='size-3' />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end' className='w-48'>
                        {hiddenItems.map((item: NavItem, index) => {
                            const isActive = href === item.url || href.split('?')[0] === item.url
                            const IconMain = getIconByUrl(item.url)

                            return (
                                <DropdownMenuItem key={`${item.title}-${item.url}-${index}`} asChild>
                                    <Link
                                        to={(item.url || '#') as string}
                                        className={cn(
                                            'flex items-center gap-2 cursor-pointer',
                                            isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
                                        )}
                                    >
                                        {/* {item.icon &&
                                            (isActive ? <FolderOpen className='size-4' /> : <Folder className='size-4' />)} */}
                                        <IconMain />
                                        <span>{item.title}</span>
                                        {item.badge && (
                                            <span className='ml-auto rounded-full bg-sidebar-accent/50 px-1.5 py-0.5 text-xs font-medium'>
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                </DropdownMenuItem>
                            )
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </nav>
    )
}
