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
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { permissionGroupSchema, type PermissionGroupFormData } from '../permission-group.schema'
import { type MenuPermission, PermissionTable } from '../permission-group-add/permission-table'
import { Breadcrumb } from '~/components/bread-crumb'
import { useNavigate, useParams } from 'react-router-dom'
import { permissionGroupApi } from '../permission-group.api'
import { toastSuccess } from '~/libs/toast.lib'

import { companyApi } from '~/features/category/cate-company/company.api'
import { useAuthStore } from '~/stores/auth.store'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'

export default function PermissionGroupEdit() {
    const t = useTrans()
    const navigate = useNavigate()
    const { id } = useParams()
    const groupId = Number(id)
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
            navigate('/permission-groups')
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
        onActionShortcut: () => navigate('/permission-groups'),
        onSubmitShortcut: handleFormSubmit(handleSubmit)
    })

    if (!groupId) {
        return <div>Invalid Group ID</div>
    }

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
                    <Breadcrumb paths={['Thiết lập', 'Chỉnh sửa nhóm quyền']} />

                    <ButtonsActionForm
                        onCancel={() => navigate('/permission-groups')}
                        isSaving={updatePermissionGroup.isPending}
                        saveFormId='permission-group-edit-form'
                    />
                </div>
                <form
                    id='permission-group-edit-form'
                    onSubmit={handleFormSubmit(handleSubmit)}
                    className='flex gap-4 mt-3 flex-1 overflow-hidden'
                    ref={formRef}
                >
                    {/* Basic Info Section - 40% width */}
                    <div className='w-[30%] bg-white dark:bg-gray-800 rounded0 dark:border-gray-700 h-full flex flex-col overflow-hidden'>
                        <div className='p-3 pb-0 shrink-0'>
                            <h2 className='font-semibold text-[14px] text-gray-800 dark:text-gray-200 mb-4'>
                                Thông tin nhóm quyền
                            </h2>
                        </div>
                        {/* Left Column */}
                        <div className='p-3 pt-0 space-y-4 overflow-y-auto flex-1'>
                            <div className='flex flex-col items-start gap-1'>
                                <CustomLabel
                                    required
                                    className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'
                                >
                                    Tên nhóm quyền
                                </CustomLabel>
                                <CustomInput
                                    name='groupName'
                                    register={register}
                                    errors={errors}
                                    placeholder='Ví dụ: Quản lý nhân viên'
                                />
                            </div>

                            {/* <div className='flex flex-col items-start gap-1'>
                                <CustomLabel
                                    required
                                    className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'
                                >
                                    Công ty
                                </CustomLabel>

                                <CustomDropdownInput
                                    control={control}
                                    name='companyId'
                                    placeholder='Chọn công ty'
                                    options={companyOptions}
                                    errors={errors}
                                    className='flex-1'
                                />
                            </div> */}

                            <div className='flex flex-col items-start gap-1'>
                                <CustomLabel className='whitespace-nowrap text-gray-700 dark:text-gray-300'>Mô tả</CustomLabel>
                                <CustomTextarea
                                    name='groupDescription'
                                    register={register}
                                    errors={errors}
                                    placeholder='Mô tả chi tiết về nhóm quyền này...'
                                    className='flex-1 min-h-[86px]'
                                />
                            </div>

                            <div className='flex gap-6 pt-2 pl-0'>
                              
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
                    </div>

                    {/* Permissions Table Component - 60% width */}
                    <div className='w-[70%] h-full overflow-hidden'>
                        <PermissionTable menuData={menuData} value={menuPermissions} onChange={setMenuPermissions} />
                    </div>
                </form>
            </Main>
        </div>
    )
}
