import { useState, useEffect, useCallback } from 'react'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { cn } from '~/utils/cns'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { Breadcrumb } from '~/components/bread-crumb'
import { useForm, Controller } from 'react-hook-form'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import { groupCatalogApi } from '~/features/sys/sys-group-catalog/group-catalog.api'
import type { MenuCatalogResType } from '~/features/sys/sys-menu-catalog/menu-catalog.type'
import { toastSuccess, toastError } from '~/libs/toast.lib'
import { permissionGroupSchema } from '../permission-groups/permission-group.schema'
import type z from 'zod'
import LangText from '~/components/lang-text'

// Permission bits (Bit positions: 0=View, 1=Add, 2=Delete, 3=Edit)
// User requirement: View=0, Add=1, Edit=2, Delete=4
const PERMISSIONS = {
    VIEW: 0,
    ADD: 1,
    EDIT: 2,
    DELETE: 4
} as const

// Mock company options
const MOCK_COMPANY_OPTIONS = [
    { value: 1, label: 'CÔNG TY CỔ PHẦN HỆ SINH THÁI KHỎE VÀ ĐẸP 365' },
    { value: 2, label: 'CÔNG TY TNHH ABC' },
    { value: 3, label: 'CÔNG TY CỔ PHẦN XYZ' }
]

interface MenuPermission {
    menuId: number
    url: string
    permission: number
}

interface PermissionFormData {
    menuPermissions: MenuPermission[]
}

// Helper function to get all menu URLs from menu data (including nested items)
const getAllMenuUrls = (menuData: MenuCatalogResType[]): string[] => {
    const urls = new Set<string>()

    const extractUrls = (items: MenuCatalogResType[]) => {
        items.forEach((item) => {
            if (item.menuLink) {
                urls.add(item.menuLink)
            }
            if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                extractUrls(item.menuCatalogChildren)
            }
        })
    }

    extractUrls(menuData)
    return Array.from(urls)
}

// Helper function to get child URLs of a parent menu
const getChildUrls = (item: MenuCatalogResType): string[] => {
    if (!item.menuCatalogChildren || item.menuCatalogChildren.length === 0) return []

    const urls = new Set<string>()
    const extractUrls = (items: MenuCatalogResType[]) => {
        items.forEach((child) => {
            if (child.menuLink) {
                urls.add(child.menuLink)
            }
            if (child.menuCatalogChildren && child.menuCatalogChildren.length > 0) {
                extractUrls(child.menuCatalogChildren)
            }
        })
    }

    extractUrls(item.menuCatalogChildren)
    return Array.from(urls)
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

export default function PermissionGroupAdd() {
    const t = useTrans()
    const navigate = useNavigate()
    const {
        control,
        register,
        handleSubmit: handleFormSubmit,
        formState: { errors }
    } = useForm<z.infer<typeof permissionGroupSchema>>({
        resolver: zodResolver(permissionGroupSchema),
        defaultValues: {
            groupName: '',
            groupDescription: '',
            groupDefault: false,
            companyId: 0,
            isActived: true
        }
    })

    // Fetch menu data from API
    const { data: menuData = [], isLoading } = useQuery({
        queryKey: ['menu-catalog'],
        queryFn: () => menuCatalogApi.getAll({ menuParentId: false, isActived: true })
    })

    const allMenuUrls = getAllMenuUrls(menuData)

    const [formData, setFormData] = useState<PermissionFormData>({
        menuPermissions: []
    })

    const [expandedGroups, setExpandedGroups] = useState<number[]>([])
    const [expandedItems, setExpandedItems] = useState<number[]>([])

    // Create group mutation
    const createGroupMutation = useMutation({
        mutationFn: groupCatalogApi.create,
        onSuccess: () => {
            toastSuccess({ keyLang: 'Tạo nhóm quyền thành công' })
            navigate('/hrm/permission-groups')
        },
        onError: (error: any) => {
            toastError({ keyLang: error?.message || 'Tạo nhóm quyền thất bại' })
        }
    })

    // Handle form submit
    const handleSubmit = handleFormSubmit((data) => {
        // Prepare menu permissions data
        const menuPermissions = formData.menuPermissions
            .map((mp) => {
                // Find menuId from menuLink
                const findMenuId = (items: MenuCatalogResType[], url: string): number | null => {
                    for (const item of items) {
                        if (item.menuLink === url) return item.menuId
                        if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                            const found = findMenuId(item.menuCatalogChildren, url)
                            if (found) return found
                        }
                    }
                    return null
                }

                const menuId = findMenuId(menuData, mp.url)
                return {
                    menuId: menuId || 0,
                    permission: mp.permission
                }
            })
            .filter((mc) => mc.menuId > 0) // Remove invalid menuIds

        // Submit data with correct field names
        // createGroupMutation.mutate({
        //     groupName: data.groupName,
        //     groupDescription: data.groupDescription || '',
        //     groupDefault: data.groupDefault || false,
        //     companyId: data.companyId,
        //     isActived: data.isActived !== undefined ? data.isActived : true,
        //     menuPermissions // Changed from menuCatalogs to menuPermissions
        // })
        console.log('menu', {
            groupName: data.groupName,
            groupDescription: data.groupDescription || '',
            groupDefault: data.groupDefault || false,
            companyId: data.companyId,
            isActived: data.isActived !== undefined ? data.isActived : true,
            menuPermissions // Changed from menuCatalogs to menuPermissions
        })
    })

    // Initialize menu permissions when menu data is loaded
    useEffect(() => {
        if (menuData.length > 0) {
            // Do NOT initialize all permissions to 0. Start empty.
            // Expand all groups by default
            setExpandedGroups(menuData.map((menu) => menu.menuId))
        }
    }, [menuData])

    const toggleGroup = useCallback((menuId: number) => {
        setExpandedGroups((prev) => (prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]))
    }, [])

    const toggleItem = useCallback((menuId: number) => {
        setExpandedItems((prev) => (prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]))
    }, [])

    // Check if a menu has a specific permission
    const hasPermission = useCallback(
        (menuId: number, permissionBit: number): boolean => {
            const menuPerm = formData.menuPermissions.find((mp) => mp.menuId === menuId)
            if (!menuPerm) return false

            if (permissionBit === PERMISSIONS.VIEW) return true // If in list, it has View
            return (menuPerm.permission & permissionBit) === permissionBit
        },
        [formData.menuPermissions]
    )

    // Toggle a permission for a menu
    const togglePermission = useCallback((menuId: number, url: string, permissionBit: number, item?: MenuCatalogResType) => {
        setFormData((prev) => {
            let newMenuPermissions = [...prev.menuPermissions]
            const existingIndex = newMenuPermissions.findIndex((mp) => mp.menuId === menuId)
            let isAdding = false

            if (permissionBit === PERMISSIONS.VIEW) {
                if (existingIndex !== -1) {
                    // Remove (Uncheck View)
                    newMenuPermissions.splice(existingIndex, 1)
                    isAdding = false
                } else {
                    // Add (Check View)
                    newMenuPermissions.push({ menuId, url, permission: 0 })
                    isAdding = true
                }
            } else {
                // For non-VIEW permissions, ensure VIEW is also checked
                if (existingIndex !== -1) {
                    const currentPerm = newMenuPermissions[existingIndex].permission
                    if ((currentPerm & permissionBit) === permissionBit) {
                        // Remove bit
                        newMenuPermissions[existingIndex].permission &= ~permissionBit
                        isAdding = false
                    } else {
                        // Add bit
                        newMenuPermissions[existingIndex].permission |= permissionBit
                        isAdding = true
                    }
                } else {
                    // Add new with bit (this also adds VIEW implicitly)
                    newMenuPermissions.push({ menuId, url, permission: permissionBit })
                    isAdding = true
                }
            }

            // Cascade to children
            if (item && item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                item.menuCatalogChildren.forEach((child) => {
                    const cascadeToChild = (childItem: MenuCatalogResType) => {
                        const childIndex = newMenuPermissions.findIndex((p) => p.menuId === childItem.menuId)

                        if (permissionBit === PERMISSIONS.VIEW) {
                            if (isAdding) {
                                if (childIndex === -1)
                                    newMenuPermissions.push({ menuId: childItem.menuId, url: childItem.menuLink, permission: 0 })
                            } else {
                                if (childIndex !== -1) {
                                    newMenuPermissions.splice(childIndex, 1)
                                }
                            }
                        } else {
                            if (isAdding) {
                                if (childIndex !== -1) {
                                    newMenuPermissions[childIndex].permission |= permissionBit
                                } else {
                                    newMenuPermissions.push({
                                        menuId: childItem.menuId,
                                        url: childItem.menuLink,
                                        permission: permissionBit
                                    })
                                }
                            } else {
                                if (childIndex !== -1) {
                                    newMenuPermissions[childIndex].permission &= ~permissionBit
                                }
                            }
                        }

                        // Recursively cascade to nested children
                        if (childItem.menuCatalogChildren && childItem.menuCatalogChildren.length > 0) {
                            childItem.menuCatalogChildren.forEach(cascadeToChild)
                        }
                    }
                    cascadeToChild(child)
                })
            }

            return { ...prev, menuPermissions: newMenuPermissions }
        })
    }, [])

    // Check all permissions for a menu (Full control)
    const toggleFullPermission = useCallback(
        (menuId: number, url: string, item?: MenuCatalogResType) => {
            const fullPermission = PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE // Max 7
            const currentPerm = formData.menuPermissions.find((mp) => mp.menuId === menuId)?.permission || 0
            const hasView = formData.menuPermissions.some((mp) => mp.menuId === menuId)

            // If already full (7) and has View, clear all. Otherwise, set full.
            const isFull = hasView && currentPerm === fullPermission

            // Get all child items recursively
            const getAllChildren = (parentItem: MenuCatalogResType): MenuCatalogResType[] => {
                if (!parentItem.menuCatalogChildren || parentItem.menuCatalogChildren.length === 0) return []
                let children: MenuCatalogResType[] = []
                parentItem.menuCatalogChildren.forEach((child) => {
                    children.push(child)
                    children = children.concat(getAllChildren(child))
                })
                return children
            }

            const allItems = item ? [item, ...getAllChildren(item)] : [{ menuId, menuLink: url } as MenuCatalogResType]

            setFormData((prev) => {
                let newMenuPermissions = [...prev.menuPermissions]

                if (isFull) {
                    // Remove all
                    const allMenuIds = allItems.map((i) => i.menuId)
                    newMenuPermissions = newMenuPermissions.filter((mp) => !allMenuIds.includes(mp.menuId))
                } else {
                    // Set full for all
                    allItems.forEach((targetItem) => {
                        const idx = newMenuPermissions.findIndex((mp) => mp.menuId === targetItem.menuId)
                        if (idx !== -1) {
                            newMenuPermissions[idx].permission = fullPermission
                        } else {
                            newMenuPermissions.push({
                                menuId: targetItem.menuId,
                                url: targetItem.menuLink,
                                permission: fullPermission
                            })
                        }
                    })
                }
                return { ...prev, menuPermissions: newMenuPermissions }
            })
        },
        [formData.menuPermissions]
    )

    const isFullPermission = useCallback(
        (menuId: number) => {
            const fullPermission = PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            const mp = formData.menuPermissions.find((mp) => mp.menuId === menuId)
            return mp ? mp.permission === fullPermission : false
        },
        [formData.menuPermissions]
    )

    // Check if all children are fully checked
    const areAllChildrenFullyChecked = useCallback(
        (item: MenuCatalogResType): boolean => {
            if (!item.menuCatalogChildren || item.menuCatalogChildren.length === 0) return false

            const childItems = getAllChildItems(item)
            if (childItems.length === 0) return false

            const fullPermission = PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            return childItems.every((child) => {
                const mp = formData.menuPermissions.find((mp) => mp.menuId === child.menuId)
                return mp ? mp.permission === fullPermission : false
            })
        },
        [formData.menuPermissions]
    )

    // Check if all items in a group are fully checked (for group header checkbox)
    const isGroupFullyChecked = useCallback(
        (menu: MenuCatalogResType): boolean => {
            if (!menu.menuCatalogChildren || menu.menuCatalogChildren.length === 0) return false
            const allItems = getAllChildItems(menu)
            const fullPermission = PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE

            if (allItems.length === 0) return false

            return allItems.every((item) => {
                const mp = formData.menuPermissions.find((mp) => mp.menuId === item.menuId)
                return mp ? mp.permission === fullPermission : false
            })
        },
        [formData.menuPermissions]
    )

    // Toggle all permissions for all items in a group
    const toggleGroupPermission = useCallback(
        (menu: MenuCatalogResType) => {
            const fullPermission = PERMISSIONS.ADD | PERMISSIONS.EDIT | PERMISSIONS.DELETE
            const isFullyChecked = isGroupFullyChecked(menu)
            const allItems = menu.menuCatalogChildren ? getAllChildItems(menu) : []

            setFormData((prev) => {
                let newMenuPermissions = [...prev.menuPermissions]

                if (isFullyChecked) {
                    // Uncheck all -> Remove from list
                    const allMenuIds = allItems.map((item) => item.menuId)
                    newMenuPermissions = newMenuPermissions.filter((mp) => !allMenuIds.includes(mp.menuId))
                } else {
                    // Check all -> Add/Update to full
                    allItems.forEach((item) => {
                        const idx = newMenuPermissions.findIndex((mp) => mp.menuId === item.menuId)
                        if (idx !== -1) {
                            newMenuPermissions[idx].permission = fullPermission
                        } else {
                            newMenuPermissions.push({ menuId: item.menuId, url: item.menuLink, permission: fullPermission })
                        }
                    })
                }
                return { ...prev, menuPermissions: newMenuPermissions }
            })
        },
        [isGroupFullyChecked]
    )

    // Check if all items in a group have a specific permission
    const hasGroupPermission = useCallback(
        (menu: MenuCatalogResType, permissionBit: number): boolean => {
            if (!menu.menuCatalogChildren || menu.menuCatalogChildren.length === 0) return false
            const allItems = getAllChildItems(menu)
            if (allItems.length === 0) return false

            return allItems.every((item) => {
                const mp = formData.menuPermissions.find((mp) => mp.menuId === item.menuId)
                if (!mp) return false
                if (permissionBit === PERMISSIONS.VIEW) return true
                return (mp.permission & permissionBit) === permissionBit
            })
        },
        [formData.menuPermissions]
    )

    // Toggle a specific permission for all items in a group
    const toggleGroupSpecificPermission = useCallback(
        (menu: MenuCatalogResType, permissionBit: number) => {
            const hasPermission = hasGroupPermission(menu, permissionBit)
            const allItems = menu.menuCatalogChildren ? getAllChildItems(menu) : []

            setFormData((prev) => {
                let newMenuPermissions = [...prev.menuPermissions]

                allItems.forEach((item) => {
                    const idx = newMenuPermissions.findIndex((mp) => mp.menuId === item.menuId)

                    if (permissionBit === PERMISSIONS.VIEW) {
                        if (hasPermission) {
                            // Remove (Uncheck View) -> Remove from list
                            if (idx !== -1) {
                                newMenuPermissions.splice(idx, 1)
                            }
                        } else {
                            // Add (Check View)
                            if (idx === -1) newMenuPermissions.push({ menuId: item.menuId, url: item.menuLink, permission: 0 })
                        }
                    } else {
                        if (hasPermission) {
                            // Remove bit
                            if (idx !== -1) newMenuPermissions[idx].permission &= ~permissionBit
                        } else {
                            // Add bit
                            if (idx !== -1) {
                                newMenuPermissions[idx].permission |= permissionBit
                            } else {
                                newMenuPermissions.push({ menuId: item.menuId, url: item.menuLink, permission: permissionBit })
                            }
                        }
                    }
                })

                return { ...prev, menuPermissions: newMenuPermissions }
            })
        },
        [hasGroupPermission]
    )

    // Auto-check parent VIEW when any child has any permission
    useEffect(() => {
        if (menuData.length === 0) return

        setFormData((prev) => {
            let newMenuPermissions = [...prev.menuPermissions]
            let hasChanges = false

            // Helper to find parent menu item by child menuId
            const findParentItem = (childId: number): MenuCatalogResType | null => {
                for (const menu of menuData) {
                    if (menu.menuCatalogChildren && menu.menuCatalogChildren.length > 0) {
                        const hasChild = (items: MenuCatalogResType[], parent: MenuCatalogResType): MenuCatalogResType | null => {
                            for (const item of items) {
                                if (item.menuId === childId) return parent
                                if (item.menuCatalogChildren && item.menuCatalogChildren.length > 0) {
                                    const found = hasChild(item.menuCatalogChildren, item)
                                    if (found) return found
                                }
                            }
                            return null
                        }
                        const found = hasChild(menu.menuCatalogChildren, menu)
                        if (found) return found
                    }
                }
                return null
            }

            // Check each permission to see if parent needs VIEW
            prev.menuPermissions.forEach((mp) => {
                const parentItem = findParentItem(mp.menuId)
                if (parentItem && parentItem.menuLink) {
                    const parentIndex = newMenuPermissions.findIndex((p) => p.menuId === parentItem.menuId)
                    // If parent doesn't have VIEW permission, add it
                    if (parentIndex === -1) {
                        newMenuPermissions.push({ menuId: parentItem.menuId, url: parentItem.menuLink, permission: 0 })
                        hasChanges = true
                    }
                }
            })

            return hasChanges ? { ...prev, menuPermissions: newMenuPermissions } : prev
        })
    }, [formData.menuPermissions, menuData])

    // Recursive component to render menu items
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
                                onCheckedChange={() => toggleFullPermission(item.menuId, item.menuLink, item)}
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
                                onCheckedChange={() => togglePermission(item.menuId, item.menuLink, PERMISSIONS.VIEW, item)}
                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                            />
                            {/* Only show Add/Edit/Delete for items without children */}
                            {!hasChildren && (
                                <>
                                    <CustomCheckbox
                                        label='Thêm'
                                        checked={hasPermission(item.menuId, PERMISSIONS.ADD)}
                                        onCheckedChange={() =>
                                            togglePermission(item.menuId, item.menuLink, PERMISSIONS.ADD, item)
                                        }
                                        labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                                    />
                                    <CustomCheckbox
                                        label='Sửa'
                                        checked={hasPermission(item.menuId, PERMISSIONS.EDIT)}
                                        onCheckedChange={() =>
                                            togglePermission(item.menuId, item.menuLink, PERMISSIONS.EDIT, item)
                                        }
                                        labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                                    />
                                    <CustomCheckbox
                                        label='Xóa'
                                        checked={hasPermission(item.menuId, PERMISSIONS.DELETE)}
                                        onCheckedChange={() =>
                                            togglePermission(item.menuId, item.menuLink, PERMISSIONS.DELETE, item)
                                        }
                                        labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                                    />
                                </>
                            )}
                        </div>
                    </div>

                    {/* Render children */}
                    {hasChildren && isExpanded && (
                        <div className='relative ml-[55px]'>
                            {/* Vertical line for children - thinner */}
                            <div className='absolute left-0 top-0 bottom-0 w-px bg-gray-300 dark:bg-gray-600' />

                            {item.menuCatalogChildren.map((child: MenuCatalogResType) => renderMenuItem(child, level + 1))}
                        </div>
                    )}
                </div>
            )
        },
        [expandedItems, hasPermission, isFullPermission, toggleItem, togglePermission, toggleFullPermission]
    )

    if (isLoading) {
        return (
            <div className='flex items-center justify-center h-screen'>
                <div className='text-gray-500'>Đang tải dữ liệu...</div>
            </div>
        )
    }

    return (
        <div className='flex flex-col min-h-screen'>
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
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <form id='permission-group-add-form' onSubmit={handleSubmit} className='space-y-6'>
                    {/* Basic Info Section - 2 Column Layout */}
                    <div className='bg-white dark:bg-gray-800 p-6 rounded-md border border-gray-200 dark:border-gray-700'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                            {/* Left Column */}
                            <div className='space-y-4'>
                                <div className='flex items-center gap-3'>
                                    <CustomLabel
                                        required
                                        className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'
                                    >
                                        Tên nhóm quyền:
                                    </CustomLabel>
                                    <CustomInput
                                        name='groupName'
                                        register={register}
                                        errors={errors}
                                        placeholder='Ví dụ: Quản lý nhân viên'
                                    />
                                </div>

                                <div className='flex items-center gap-3'>
                                    <CustomLabel
                                        required
                                        className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'
                                    >
                                        Công ty:
                                    </CustomLabel>
                                    <CustomDropdownInput
                                        control={control}
                                        name='companyId'
                                        placeholder='Chọn công ty'
                                        options={MOCK_COMPANY_OPTIONS}
                                        errors={errors}
                                        className='flex-1'
                                    />
                                </div>

                                <div className='flex gap-6 pt-2 pl-[132px]'>
                                    <Controller
                                        control={control}
                                        name='isActived'
                                        render={({ field }) => (
                                            <CustomCheckbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                label='Kích hoạt'
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Right Column - Textarea with label on same row */}
                            <div className='flex items-start gap-3'>
                                <CustomLabel className='pt-2 whitespace-nowrap text-gray-700 dark:text-gray-300'>
                                    Mô tả:
                                </CustomLabel>
                                <CustomTextarea
                                    name='groupDescription'
                                    register={register}
                                    errors={errors}
                                    placeholder='Mô tả chi tiết về nhóm quyền này...'
                                    className='flex-1 min-h-[86px]'
                                />
                            </div>
                        </div>
                    </div>

                    {/* Permissions Section */}
                    <div className='bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 overflow-hidden'>
                        <div className='p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between'>
                            <h2 className='font-semibold text-base text-gray-800 dark:text-gray-200'>Phân quyền chức năng</h2>
                        </div>

                        <div className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {menuData.map((menu) => (
                                <div key={menu.menuId} className='bg-white dark:bg-gray-800'>
                                    {/* Group Header */}
                                    <div className='w-full bg-gray-50 dark:bg-gray-900 px-6 py-2 flex items-center justify-between gap-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors pr-10'>
                                        <div className='flex items-center gap-3 min-w-[250px]'>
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

                                            <CustomCheckbox
                                                checked={isGroupFullyChecked(menu)}
                                                onCheckedChange={() => toggleGroupPermission(menu)}
                                                className='data-[state=checked]:bg-primary border-gray-300 dark:border-gray-600'
                                                onClick={(e) => e.stopPropagation()}
                                            />

                                            <span className='font-medium text-[14px] text-gray-800 dark:text-gray-200'>
                                                {menu.menuName}
                                            </span>
                                        </div>

                                        <div className='flex items-center gap-8'>
                                            {/* Only show View checkbox for group headers (parent items with children) */}
                                            <CustomCheckbox
                                                label='Xem'
                                                checked={hasGroupPermission(menu, PERMISSIONS.VIEW)}
                                                onCheckedChange={() => toggleGroupSpecificPermission(menu, PERMISSIONS.VIEW)}
                                                labelClassName='text-gray-600 dark:text-gray-400 font-normal text-sm cursor-pointer'
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                    </div>

                                    {/* Group Content */}
                                    {expandedGroups.includes(menu.menuId) && (
                                        <div className='px-6 pb-4 animate-in slide-in-from-top-2 duration-200'>
                                            <div className='space-y-1'>
                                                {menu.menuCatalogChildren?.map((item: MenuCatalogResType) =>
                                                    renderMenuItem(item, 0)
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </form>
            </Main>
            <footer className={cn('z-50 h-12 sticky bottom-0 w-full shadow border-t border-gray-200 dark:border-gray-800')}>
                <div
                    className={cn(
                        'relative flex h-full items-center gap-3 p-4 sm:gap-4 after:bg-background/95 after:absolute after:inset-0 after:-z-10 after:backdrop-blur-sm'
                    )}
                >
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), 'Thêm mới nhóm quyền']} />
                        <div className='flex gap-2'>
                            <CustomButton color={'error'} mode='soft'>
                                <LangText langKey='ERP_DIA_CANCEL_BTN' />
                            </CustomButton>
                            <CustomButton form='permission-group-add-form' type='submit'>
                                <LangText langKey='ERP_DIA_ADD_BTN' />
                            </CustomButton>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}
