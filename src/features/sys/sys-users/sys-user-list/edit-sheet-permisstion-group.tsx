import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type z from 'zod'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import { toastSuccess } from '~/libs/toast.lib'

import { companyApi } from '~/features/category/cate-company/company.api'
import { useAuthStore } from '~/stores/auth.store'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { permissionGroupSchema, type PermissionGroupFormData } from '~/features/hrm/permission-groups/permission-group.schema'
import { PermissionTable, type MenuPermission } from '~/features/hrm/permission-groups/permission-group-add/permission-table'
import { permissionGroupApi } from '~/features/hrm/permission-groups/permission-group.api'
import { Sheet } from '~/shadcn/sheet'
import { CustomSheetContent } from '~/components/customs/cus-sheet'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/shadcn/collapsible'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { queryClient } from '~/config/query-client.config'

type PermissionGroupEditSheetProps = {
    groupId: number
    onClose: () => void
    open: boolean
}

export default function PermissionGroupEditSheet({ groupId, onClose, open }: PermissionGroupEditSheetProps) {
    const { info } = useAuthStore()
    const formRef = useRef<HTMLFormElement>(null)

    const {
        control,
        register,
        handleSubmit: handleFormSubmit,
        formState: { errors },
        reset
    } = useForm<z.infer<typeof permissionGroupSchema>>({
        resolver: zodResolver(permissionGroupSchema),
        defaultValues: {
            groupName: '',
            groupDescription: '',
            groupDefault: false,
            companyId: info?.companyId || 0,
            isActived: true
        }
    })

    const [menuPermissions, setMenuPermissions] = useState<MenuPermission[]>([])

    // hidden scroll
    useEffect(() => {
        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = 'auto'
        }
    }, [])

    // Fetch menu data from API
    const { data: menuData = [] } = useQuery({
        queryKey: ['menu-catalog'],
        queryFn: () => menuCatalogApi.getAll({ menuParentId: false, isActived: true })
    })

    // Fetch company data
    const { data: companies = [] } = useQuery({
        queryKey: ['company-list'],
        queryFn: () => companyApi.getAllSimple()
    })

    const companyOptions = companies.map((c) => ({
        value: c.id,
        label: c.name
    }))

    // Fetch permission group details
    const { data: groupData, isSuccess } = useQuery({
        queryKey: ['permission-group', groupId],
        queryFn: () => permissionGroupApi.getById(groupId),
        enabled: !!groupId
    })

    // Helper to recursively extract permissions from nested menuCatalogs
    const extractPermissions = (menus: any[]): MenuPermission[] => {
        let permissions: MenuPermission[] = []
        menus.forEach((menu) => {
            if (menu.permission !== undefined) {
                permissions.push({
                    menuId: menu.menuId,
                    permission: menu.permission,
                    url: menu.menuLink || '' // Add url if needed by PermissionTable logic, though we use menuId mainly now
                })
            }
            if (menu.menuCatalogChildren && menu.menuCatalogChildren.length > 0) {
                permissions = [...permissions, ...extractPermissions(menu.menuCatalogChildren)]
            }
        })
        return permissions
    }

    // Populate form and permissions when data is fetched
    useEffect(() => {
        if (isSuccess && groupData) {
            // Map API response to form fields
            const data = groupData.data || groupData // Handle response wrapper
            console.log('Group Data Fetched:', data)

            // Map company object to companyId
            const companyId = data.company?.id || data.companyId || 0

            reset({
                groupName: data.name,
                groupDescription: data.description,
                groupDefault: data.default,
                companyId: companyId,
                isActived: data.isActived
            })

            // Populate menu permissions
            if (data.menuCatalogs) {
                const existingPermissions = extractPermissions(data.menuCatalogs)
                setMenuPermissions(existingPermissions)
            }
        }
    }, [isSuccess, groupData, reset])

    const updatePermissionGroup = useMutation({
        mutationFn: (data: z.infer<typeof permissionGroupSchema>) => permissionGroupApi.update(groupId, data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật nhóm quyền thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['employees-disabled'] })
            onClose()
        }
    })

    // Handle form submit
    const handleSubmit = (data: PermissionGroupFormData) => {
        // Prepare menu permissions data
        const formattedMenuPermissions = menuPermissions.map((mp) => ({
            menuId: mp.menuId,
            permission: mp.permission
        }))

        console.log('Body Payload (Update):', {
            groupName: data.groupName,
            groupDescription: data.groupDescription || '',
            groupDefault: data.groupDefault || false,
            companyId: data.companyId,
            isActived: data.isActived !== undefined ? data.isActived : true,
            menuPermissions: formattedMenuPermissions
        })

        updatePermissionGroup.mutate({
            groupName: data.groupName,
            groupDescription: data.groupDescription || '',
            groupDefault: data.groupDefault || false,
            companyId: info?.companyId || 0,
            isActived: data.isActived !== undefined ? data.isActived : true,
            menuPermissions: formattedMenuPermissions
        })
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => onClose(),
        onSubmitShortcut: handleFormSubmit(handleSubmit)
    })

    const [openCollapse, setOpenOpenCollapse] = useState(true)

    if (!groupId) {
        return <div>Invalid Group ID</div>
    }

    return (
        <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
            <CustomSheetContent side='right' className='w-full! max-w-[740px]! p-0 gap-0!'>
                <div className='flex items-center justify-between w-full shrink-0 px-3 pt-3'>
                    <p className='text-[16px] font-bold'>Chỉnh sửa nhóm quyền</p>

                    <ButtonsActionForm
                        onCancel={() => onClose()}
                        isSaving={updatePermissionGroup.isPending}
                        saveFormId='permission-group-edit-form'
                    />
                </div>
                <form
                    id='permission-group-edit-form'
                    onSubmit={handleFormSubmit(handleSubmit)}
                    className='flex mt-3 flex-1 overflow-hidden flex-col'
                    ref={formRef}
                >
                    {/* Basic Info Section - 40% width */}
                    <Collapsible defaultOpen={true} open={openCollapse} onOpenChange={setOpenOpenCollapse}>
                        <div className='w-full bg-white dark:bg-gray-800 rounded0 dark:border-gray-700 overflow-hidden border-b'>
                            {/* Header */}
                            <CollapsibleTrigger asChild>
                                <button type='button' className='w-full px-3 pb-3 flex items-center gap-1 text-left'>
                                    <h2 className='font-semibold text-[14px] text-gray-800 dark:text-gray-200'>
                                        Thông tin nhóm quyền
                                    </h2>

                                    {openCollapse ? (
                                        <ChevronDown className='h-4 w-4 transition-transform data-[state=open]:rotate-180' />
                                    ) : (
                                        <ChevronUp className='h-4 w-4 transition-transform data-[state=open]:rotate-180' />
                                    )}
                                </button>
                            </CollapsibleTrigger>

                            {/* Content */}
                            <CollapsibleContent>
                                <div className='p-3 pt-0 space-y-1 overflow-y-auto flex-1'>
                                    <div className='flex flex-col items-start gap-1'>
                                        <div className='flex items-center justify-between w-full'>
                                            <CustomLabel
                                                required
                                                className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'
                                            >
                                                Tên nhóm quyền
                                            </CustomLabel>

                                            <div className='flex gap-6 pl-0'>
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
                                        <CustomInput
                                            name='groupName'
                                            register={register}
                                            errors={errors}
                                            placeholder='Ví dụ: Quản lý nhân viên'
                                        />
                                    </div>

                                    <div className='flex flex-col items-start gap-1'>
                                        <CustomLabel className='whitespace-nowrap text-gray-700 dark:text-gray-300'>
                                            Mô tả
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
                            </CollapsibleContent>
                        </div>
                    </Collapsible>

                    {/* Permissions Table Component - 60% width */}
                    <div className='w-full h-full overflow-hidden'>
                        <PermissionTable menuData={menuData} value={menuPermissions} onChange={setMenuPermissions} />
                    </div>
                </form>
            </CustomSheetContent>
        </Sheet>
    )
}
