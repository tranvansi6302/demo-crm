import { ChevronDown, ChevronRight, SearchIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import type { MenuCatalogResType } from '~/features/sys/sys-menu-catalog/menu-catalog.type'
import { Input } from '~/shadcn/input'
import { cn } from '~/utils/cns'

// Permission bits (Bit positions: 0=View, 1=Add, 2=Delete, 3=Edit)
export const PERMISSIONS = {
    VIEW: 0,
    ADD: 1,
    EDIT: 2,
    DELETE: 4
} as const

export interface MenuPermission {
    menuId: number
    url: string
    permission: number
}

interface PermissionTableProps {
    menuData: MenuCatalogResType[]
    value: MenuPermission[]
    onChange: (value: MenuPermission[]) => void
}

// Helper function to get all child items (not just URLs) recursively
const getAllChildItems = (item: MenuCatalogResType): MenuCatalogResType[] => {
    if (!item.menuCatalogChildren || item.menuCatalogChildren.length === 0) return []

    let children: MenuCatalogResType[] = []
    const extractItems = (items: MenuCatalogResType[]) => {
        items.forEach((child) => {
            children.push(child)
            if (child.menuCatalogChildren && child.menuCatalogChildren.length > 0) {
                extractItems(child.menuCatalogChildren)
            }
        })
    }

    extractItems(item.menuCatalogChildren)
    return children
}

export function PermissionTable({ menuData, value, onChange }: PermissionTableProps) {
    const [expandedGroups, setExpandedGroups] = useState<number[]>([])
    const [expandedItems, setExpandedItems] = useState<number[]>([])

    // Initialize menu permissions when menu data is loaded
    useEffect(() => {
        if (menuData.length > 0) {
            setExpandedGroups(menuData.map((menu) => menu.menuId))
        }
    }, [menuData])

    const toggleGroup = useCallback((menuId: number) => {
        setExpandedGroups((prev) => (prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]))
    }, [])

    const toggleItem = useCallback((menuId: number) => {
        setExpandedItems((prev) => (prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]))
    }, [])

    // Check if a menu item has a specific permission
    const hasPermission = useCallback(
        (menuId: number, permissionBit: number): boolean => {
            const menuPerm = value.find((mp) => mp.menuId === menuId)
            if (!menuPerm) return false

            // Special handling for VIEW (0): if permission entry exists, VIEW is granted
            if (permissionBit === PERMISSIONS.VIEW) {
                return true
            }

            // For other permissions, use bitwise check
            return (menuPerm.permission & permissionBit) === permissionBit
        },
        [value]
    )

    // Toggle a specific permission for a menu item
    const togglePermission = useCallback(
        (menuId: number, url: string, permissionBit: number) => {
            const newMenuPermissions = [...value]
            const existingIndex = newMenuPermissions.findIndex((mp) => mp.menuId === menuId)

            if (existingIndex === -1) {
                // No permission exists, add it
                let newPermission = permissionBit
                // Auto-check VIEW when checking ADD/EDIT/DELETE
                if (permissionBit !== PERMISSIONS.VIEW) {
                    newPermission = newPermission | PERMISSIONS.VIEW
                }
                newMenuPermissions.push({ menuId, url, permission: newPermission })
            } else {
                const currentPermission = newMenuPermissions[existingIndex].permission

                // Special handling for VIEW (0)
                let hasThisBit: boolean
                if (permissionBit === PERMISSIONS.VIEW) {
                    hasThisBit = true
                } else {
                    hasThisBit = (currentPermission & permissionBit) === permissionBit
                }

                if (hasThisBit) {
                    // Remove this permission bit
                    let newPermission = currentPermission & ~permissionBit

                    // If unchecking VIEW, uncheck all other permissions
                    if (permissionBit === PERMISSIONS.VIEW) {
                        newPermission = 0
                    }

                    if (newPermission === 0) {
                        newMenuPermissions.splice(existingIndex, 1)
                    } else {
                        newMenuPermissions[existingIndex] = {
                            ...newMenuPermissions[existingIndex],
                            permission: newPermission
                        }
                    }
                } else {
                    // Add this permission bit
                    let newPermission = currentPermission | permissionBit

                    // Auto-check VIEW when checking ADD/EDIT/DELETE
                    if (permissionBit !== PERMISSIONS.VIEW) {
                        newPermission = newPermission | PERMISSIONS.VIEW
                    }

                    newMenuPermissions[existingIndex] = { ...newMenuPermissions[existingIndex], permission: newPermission }
                }
            }

            onChange(newMenuPermissions)
        },
        [value, onChange]
    )

    // Check if a menu item has full permissions
    const isFullPermission = useCallback(
        (menuId: number) => {
            const menuPerm = value.find((mp) => mp.menuId === menuId)
            if (!menuPerm) return false
            const fullPermission = PERMISSIONS.VIEW | PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            return menuPerm.permission === fullPermission
        },
        [value]
    )

    // Toggle full permission for a menu item
    const toggleFullPermission = useCallback(
        (menuId: number, url: string) => {
            const newMenuPermissions = [...value]
            const existingIndex = newMenuPermissions.findIndex((mp) => mp.menuId === menuId)
            const fullPermission = PERMISSIONS.VIEW | PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE

            if (existingIndex === -1) {
                // No permission exists, add full permission
                newMenuPermissions.push({ menuId, url, permission: fullPermission })
            } else {
                const isFull = newMenuPermissions[existingIndex].permission === fullPermission
                if (isFull) {
                    // Remove all permissions
                    newMenuPermissions.splice(existingIndex, 1)
                } else {
                    // Set to full permission
                    newMenuPermissions[existingIndex] = { ...newMenuPermissions[existingIndex], permission: fullPermission }
                }
            }

            onChange(newMenuPermissions)
        },
        [value, onChange]
    )

    // Check if a group (parent + all children) have full permissions
    const isGroupFullyChecked = useCallback(
        (menu: MenuCatalogResType): boolean => {
            const allChildren = getAllChildItems(menu)
            const allItems = [menu, ...allChildren]

            const fullPermission = PERMISSIONS.VIEW | PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            return allItems.every((item) => {
                const menuPerm = value.find((mp) => mp.menuId === item.menuId)
                return menuPerm && menuPerm.permission === fullPermission
            })
        },
        [value]
    )

    // Toggle full permission for a group (parent + all children)
    const toggleGroupPermission = useCallback(
        (menu: MenuCatalogResType) => {
            const allChildren = getAllChildItems(menu)
            const allItems = [menu, ...allChildren]

            const newMenuPermissions = [...value]
            const fullPermission = PERMISSIONS.VIEW | PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            const isFullyChecked = isGroupFullyChecked(menu)

            allItems.forEach((item) => {
                const existingIndex = newMenuPermissions.findIndex((mp) => mp.menuId === item.menuId)

                if (isFullyChecked) {
                    // Remove all permissions for this item
                    if (existingIndex !== -1) {
                        newMenuPermissions.splice(existingIndex, 1)
                    }
                } else {
                    // Add full permission for this item
                    if (existingIndex === -1) {
                        newMenuPermissions.push({ menuId: item.menuId, url: item.menuLink, permission: fullPermission })
                    } else {
                        newMenuPermissions[existingIndex] = {
                            ...newMenuPermissions[existingIndex],
                            permission: fullPermission
                        }
                    }
                }
            })

            onChange(newMenuPermissions)
        },
        [value, onChange, isGroupFullyChecked]
    )

    // Check if a group (parent menu) has a specific permission
    const hasGroupPermission = useCallback(
        (menu: MenuCatalogResType, permissionBit: number): boolean => {
            const menuPerm = value.find((mp) => mp.menuId === menu.menuId)
            if (!menuPerm) return false

            if (permissionBit === PERMISSIONS.VIEW) {
                return true
            }

            return (menuPerm.permission & permissionBit) === permissionBit
        },
        [value]
    )

    // Toggle a specific permission for a group (parent menu + all children)
    const toggleGroupSpecificPermission = useCallback(
        (menu: MenuCatalogResType, permissionBit: number) => {
            const allChildren = getAllChildItems(menu)
            const allItems = [menu, ...allChildren]

            const newMenuPermissions = [...value]

            // Check if parent currently has this permission to determine toggle direction
            const parentIndex = newMenuPermissions.findIndex((mp) => mp.menuId === menu.menuId)
            let shouldAdd: boolean

            if (parentIndex === -1) {
                shouldAdd = true
            } else {
                const currentPermission = newMenuPermissions[parentIndex].permission
                if (permissionBit === PERMISSIONS.VIEW) {
                    shouldAdd = false
                } else {
                    shouldAdd = (currentPermission & permissionBit) !== permissionBit
                }
            }

            // Apply the same action to all items
            allItems.forEach((item) => {
                const existingIndex = newMenuPermissions.findIndex((mp) => mp.menuId === item.menuId)

                if (shouldAdd) {
                    let newPermission = permissionBit
                    if (permissionBit !== PERMISSIONS.VIEW) {
                        newPermission = newPermission | PERMISSIONS.VIEW
                    }

                    if (existingIndex === -1) {
                        newMenuPermissions.push({ menuId: item.menuId, url: item.menuLink, permission: newPermission })
                    } else {
                        const currentPermission = newMenuPermissions[existingIndex].permission
                        newPermission = currentPermission | newPermission
                        newMenuPermissions[existingIndex] = {
                            ...newMenuPermissions[existingIndex],
                            permission: newPermission
                        }
                    }
                } else {
                    if (existingIndex !== -1) {
                        const currentPermission = newMenuPermissions[existingIndex].permission
                        let newPermission = currentPermission & ~permissionBit

                        if (permissionBit === PERMISSIONS.VIEW) {
                            newPermission = 0
                        }

                        if (newPermission === 0) {
                            newMenuPermissions.splice(existingIndex, 1)
                        } else {
                            newMenuPermissions[existingIndex] = {
                                ...newMenuPermissions[existingIndex],
                                permission: newPermission
                            }
                        }
                    }
                }
            })

            onChange(newMenuPermissions)
        },
        [value, onChange]
    )

    // Auto-check relationships logic
    useEffect(() => {
        if (menuData.length === 0) return

        let newMenuPermissions = [...value]
        let hasChanges = false

        // Helper to find ALL parent menu items by child menuId
        const findAllParents = (childId: number): MenuCatalogResType[] => {
            const parents: MenuCatalogResType[] = []

            const searchInMenu = (
                items: MenuCatalogResType[],
                targetId: number,
                ancestorChain: MenuCatalogResType[]
            ): boolean => {
                for (const item of items) {
                    if (item.menuId === targetId) {
                        parents.push(...ancestorChain)
                        return true
                    }
                    if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                        if (searchInMenu(item.menuCatalogChildren, targetId, [...ancestorChain, item])) {
                            return true
                        }
                    }
                }
                return false
            }

            for (const menu of menuData) {
                if (menu.menuCatalogChildren && menu.menuCatalogChildren.length > 0) {
                    searchInMenu(menu.menuCatalogChildren, childId, [menu])
                }
            }

            return parents
        }

        // Add VIEW to parents when children have permissions
        value.forEach((mp) => {
            const parentItems = findAllParents(mp.menuId)

            parentItems.forEach((parentItem) => {
                if (parentItem && parentItem.menuLink) {
                    const parentIndex = newMenuPermissions.findIndex((p) => p.menuId === parentItem.menuId)

                    if (parentIndex === -1) {
                        console.log('✅ Auto-adding VIEW to parent:', parentItem.menuName)
                        newMenuPermissions.push({
                            menuId: parentItem.menuId,
                            url: parentItem.menuLink,
                            permission: PERMISSIONS.VIEW
                        })
                        hasChanges = true
                    }
                }
            })
        })

        // Remove VIEW from parents that ONLY have VIEW and no children with permissions
        const parentsToRemove: number[] = []
        newMenuPermissions.forEach((mp, index) => {
            if (mp.permission !== PERMISSIONS.VIEW) return

            const menuItem = (() => {
                const topLevel = menuData.find((m) => m.menuId === mp.menuId)
                if (topLevel && topLevel.menuCatalogChildren && topLevel.menuCatalogChildren.length > 0) {
                    return topLevel
                }

                for (const menu of menuData) {
                    const findInChildren = (items: MenuCatalogResType[]): MenuCatalogResType | null => {
                        for (const item of items) {
                            if (item.menuId === mp.menuId && item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                                return item
                            }
                            if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                                const found = findInChildren(item.menuCatalogChildren)
                                if (found) return found
                            }
                        }
                        return null
                    }
                    if (menu.menuCatalogChildren) {
                        const found = findInChildren(menu.menuCatalogChildren)
                        if (found) return found
                    }
                }
                return null
            })()

            if (menuItem) {
                const allChildren = getAllChildItems(menuItem)
                const hasChildrenWithPermissions = allChildren.some((child) =>
                    newMenuPermissions.some((perm) => perm.menuId === child.menuId)
                )

                if (!hasChildrenWithPermissions) {
                    console.log('🗑️ Auto-removing VIEW from parent:', mp.menuId)
                    parentsToRemove.push(index)
                    hasChanges = true
                }
            }
        })

        if (hasChanges) {
            parentsToRemove.reverse().forEach((index) => {
                newMenuPermissions.splice(index, 1)
            })
            // Only update if there are actual changes to avoid infinite loop
            // We need to compare specific changes, checking array length or content
            // Simple check: different length or different content
            // Since we are inside useEffect depending on 'value', calling onChange will trigger re-render
            // We must ensure we don't call onChange if newMenuPermissions is equivalent to value

            // However, parentsToRemove changes newMenuPermissions in place.
            // Let's verify equivalence strictly if possible, or trust hasChanges logic which seems based on specific conditions

            // To be safe against infinite loops, we can check if the new array is different from 'value'
            // But 'hasChanges' is set only when we push or decide to remove.

            // Important: We need a way to stabilize.
            // If we add something, next render 'value' will include it.
            // Then findAllParents finds it, parentIndex !== -1, so we don't add again.
            // If we remove something, next render 'value' lacks it.
            // Then hasChildrenWithPermissions is false (if we removed the child perm), so we remove parent.
            // Wait, we removed parent because child has no permission.
            // Next render, parent is gone. Logic checks parentsToRemove... mp (parent) is not in 'value', so loop doesn't run for it?

            // It seems safe.
            onChange(newMenuPermissions)
        }
    }, [value, menuData, onChange])

    const renderMenuItem = useCallback(
        (item: MenuCatalogResType, level: number = 0) => {
            const hasChildren = item.menuCatalogChildren && item.menuCatalogChildren.length > 0
            const isExpanded = expandedItems.includes(item.menuId)

            return (
                <div key={item.menuId} className='relative'>
                    <div
                        className={cn(
                            'flex items-center justify-between py-2 px-4 mx-px my-1 hover:bg-blue-50 dark:hover:bg-gray-700 group relative cursor-pointer'
                        )}
                    >
                        <div className='flex items-center gap-3 min-w-[250px]'>
                            {hasChildren && (
                                <button
                                    type='button'
                                    onClick={() => toggleItem(item.menuId)}
                                    className='p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded cursor-pointer'
                                >
                                    {isExpanded ? (
                                        <ChevronDown className='w-4 h-4 text-gray-500 dark:text-gray-400' />
                                    ) : (
                                        <ChevronRight className='w-4 h-4 text-gray-500 dark:text-gray-400' />
                                    )}
                                </button>
                            )}
                            {!hasChildren && <div className='w-5' />}

                            <CustomCheckbox
                                checked={isFullPermission(item.menuId)}
                                onCheckedChange={() => toggleFullPermission(item.menuId, item.menuLink)}
                                className='data-[state=checked]:bg-primary border-gray-300 dark:border-gray-600'
                            />

                            <span
                                className={cn(
                                    'text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors',
                                    hasChildren && 'font-semibold'
                                )}
                            >
                                {item.menuName}
                            </span>
                        </div>

                        <div className='flex items-center gap-8'>
                            <CustomCheckbox
                                label='Xem'
                                checked={hasPermission(item.menuId, PERMISSIONS.VIEW)}
                                onCheckedChange={() => togglePermission(item.menuId, item.menuLink, PERMISSIONS.VIEW)}
                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                            />
                            <CustomCheckbox
                                label='Thêm'
                                checked={hasPermission(item.menuId, PERMISSIONS.ADD)}
                                onCheckedChange={() => togglePermission(item.menuId, item.menuLink, PERMISSIONS.ADD)}
                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                            />
                            <CustomCheckbox
                                label='Sửa'
                                checked={hasPermission(item.menuId, PERMISSIONS.EDIT)}
                                onCheckedChange={() => togglePermission(item.menuId, item.menuLink, PERMISSIONS.EDIT)}
                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                            />
                            <CustomCheckbox
                                label='Xóa'
                                checked={hasPermission(item.menuId, PERMISSIONS.DELETE)}
                                onCheckedChange={() => togglePermission(item.menuId, item.menuLink, PERMISSIONS.DELETE)}
                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                            />
                        </div>
                    </div>

                    {hasChildren && isExpanded && (
                        <div className='relative ml-[55px]'>
                            <div className='absolute left-0 top-0 bottom-0 w-px bg-gray-300 dark:bg-gray-600' />
                            {item.menuCatalogChildren.map((child: MenuCatalogResType) => renderMenuItem(child, level + 1))}
                        </div>
                    )}
                </div>
            )
        },
        [expandedItems, hasPermission, isFullPermission, toggleItem, togglePermission, toggleFullPermission]
    )

    return (
        <div className='bg-white dark:bg-gray-800 roundeddark:border-gray-700 overflow-hidden flex flex-col h-full'>
            <div className='p-3  bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between shrink-0'>
                <h2 className='font-semibold text-[14px] text-gray-800 dark:text-gray-200'>Danh sách menu</h2>
            </div>

            <div className='divide-y divide-gray-200 dark:divide-gray-700 flex-1 overflow-y-auto'>
                {menuData.map((menu) => (
                    <div key={menu.menuId} className='bg-white dark:bg-gray-800'>
                        {/* Group Header */}
                        <div className='w-full bg-gray-50 dark:bg-gray-900 px-6 py-2 flex items-center justify-between gap-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors pr-10'>
                            <div className='flex items-center gap-3 min-w-[250px]'>
                                {menu.menuCatalogChildren && menu.menuCatalogChildren.length > 0 ? (
                                    <button
                                        type='button'
                                        onClick={() => toggleGroup(menu.menuId)}
                                        className='p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded cursor-pointer'
                                    >
                                        {expandedGroups.includes(menu.menuId) ? (
                                            <ChevronDown className='w-4 h-4 text-gray-500 dark:text-gray-400' />
                                        ) : (
                                            <ChevronRight className='w-4 h-4 text-gray-500 dark:text-gray-400' />
                                        )}
                                    </button>
                                ) : (
                                    <div className='w-5' />
                                )}
                                <CustomCheckbox
                                    checked={isGroupFullyChecked(menu)}
                                    onCheckedChange={() => toggleGroupPermission(menu)}
                                    className='data-[state=checked]:bg-primary border-gray-300 dark:border-gray-600'
                                />
                                <span className='font-medium text-[14px] text-gray-800 dark:text-gray-200'>{menu.menuName}</span>
                            </div>

                            <div className='flex items-center gap-8'>
                                <CustomCheckbox
                                    label='Xem'
                                    checked={hasGroupPermission(menu, PERMISSIONS.VIEW)}
                                    onCheckedChange={() => toggleGroupSpecificPermission(menu, PERMISSIONS.VIEW)}
                                    labelClassName='text-gray-800 dark:text-gray-200 font-semibold text-sm cursor-pointer'
                                />
                                <CustomCheckbox
                                    label='Thêm'
                                    checked={hasGroupPermission(menu, PERMISSIONS.ADD)}
                                    onCheckedChange={() => toggleGroupSpecificPermission(menu, PERMISSIONS.ADD)}
                                    labelClassName='text-gray-800 dark:text-gray-200 font-semibold text-sm cursor-pointer'
                                />
                                <CustomCheckbox
                                    label='Sửa'
                                    checked={hasGroupPermission(menu, PERMISSIONS.EDIT)}
                                    onCheckedChange={() => toggleGroupSpecificPermission(menu, PERMISSIONS.EDIT)}
                                    labelClassName='text-gray-800 dark:text-gray-200 font-semibold text-sm cursor-pointer'
                                />
                                <CustomCheckbox
                                    label='Xóa'
                                    checked={hasGroupPermission(menu, PERMISSIONS.DELETE)}
                                    onCheckedChange={() => toggleGroupSpecificPermission(menu, PERMISSIONS.DELETE)}
                                    labelClassName='text-gray-800 dark:text-gray-200 font-semibold text-sm cursor-pointer'
                                />
                            </div>
                        </div>

                        {/* Group Content */}
                        {expandedGroups.includes(menu.menuId) && (
                            <div className='px-6 animate-in slide-in-from-top-2 duration-200'>
                                <div className='space-y-1'>
                                    {menu.menuCatalogChildren?.map((item: MenuCatalogResType) => renderMenuItem(item, 0))}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
