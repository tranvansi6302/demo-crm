import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type z from 'zod'
import { CustomCheckbox } from '~/components/customs/cus-checkbox'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import { permissionGroupSchema, type PermissionGroupFormData } from '../permission-group.schema'
import { type MenuPermission, PermissionTable } from './permission-table'
import { permissionGroupApi } from '../permission-group.api'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'

interface PermissionGroupAddFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

export function PermissionGroupAddForm({ onSuccess, onCancel }: PermissionGroupAddFormProps) {
    const { info } = useAuthStore()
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
            companyId: info?.companyId || 0,
            isActived: true
        }
    })
    const formRef = useRef<HTMLFormElement>(null)

    // hidden scroll
    // This side effect might be undesirable for a drawer potentially, but let's keep it if it was intended for the specific layout.
    // Actually, if it's in a drawer, we might not want to hide body overflow globally unless the drawer handles it.
    // The Sheet component usually handles body scroll locking.
    // I will remove this global effect for the reusable component, as the parent or Drawer/Sheet should handle it.

    // Fetch menu data from API
    const { data: menuData = [], isLoading } = useQuery({
        queryKey: ['menu-catalog'],
        queryFn: () => menuCatalogApi.getAll({ menuParentId: false, isActived: true })
    })

    const createPermissionGroup = useMutation({
        mutationFn: (data: z.infer<typeof permissionGroupSchema>) => permissionGroupApi.create(data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Thêm mới nhóm quyền thành công'
            })
            if (onSuccess) onSuccess()
        }
    })

    const [menuPermissions, setMenuPermissions] = useState<MenuPermission[]>([])

    // Handle form submit
    const handleSubmit = (data: PermissionGroupFormData) => {
        // Prepare menu permissions data
        const formattedMenuPermissions = menuPermissions.map((mp) => ({
            menuId: mp.menuId,
            permission: mp.permission
        }))

        createPermissionGroup.mutate({
            groupName: data.groupName,
            groupDescription: data.groupDescription || '',
            groupDefault: data.groupDefault || false,
            companyId: info?.companyId || 0,
            isActived: data.isActived !== undefined ? data.isActived : true,
            menuPermissions: formattedMenuPermissions
        })
    }

    // We can keep the hook but we need to ensure it doesn't conflict if multiple forms.
    // It attaches to the formRef.
    useEnterAsTab(formRef, {
        onActionShortcut: onCancel,
        onSubmitShortcut: handleFormSubmit(handleSubmit)
    })

    if (isLoading) {
        return (
            <div className='flex items-center justify-center h-full min-h-[200px]'>
                <div className='text-gray-500'>Đang tải dữ liệu...</div>
            </div>
        )
    }

    return (
        <>
            <div className='flex items-center justify-between w-full shrink-0 p-4 pb-0'>
                <h3 className='font-semibold text-lg'>Thêm mới nhóm quyền</h3>

                <ButtonsActionForm
                    onCancel={onCancel}
                    isSaving={createPermissionGroup.isPending}
                    saveFormId='permission-group-add-form'
                />
            </div>

            <form
                id='permission-group-add-form'
                onSubmit={handleFormSubmit(handleSubmit)}
                className='flex flex-col lg:flex-row gap-4 p-4 mt-0 flex-1 overflow-hidden'
                ref={formRef}
            >
                {/* Basic Info Section */}
                <div className='w-full lg:w-[30%] bg-white dark:bg-gray-800 rounded dark:border-gray-700 h-full flex flex-col overflow-hidden shadow-sm'>
                    <div className='p-3 pb-0 shrink-0'>
                        <h2 className='font-semibold text-[14px] text-gray-800 dark:text-gray-200 mb-4'>Thông tin nhóm quyền</h2>
                    </div>

                    {/* Left Column */}
                    <div className='p-3 pt-0 space-y-4 overflow-y-auto flex-1'>
                        <div className='flex flex-col items-start gap-1'>
                            <CustomLabel required className='whitespace-nowrap min-w-[120px] text-gray-700 dark:text-gray-300'>
                                Tên nhóm quyền
                            </CustomLabel>
                            <CustomInput
                                name='groupName'
                                register={register}
                                errors={errors}
                                placeholder='Ví dụ: Quản lý nhân viên'
                            />
                        </div>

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
                                    <CustomCheckbox checked={field.value} onCheckedChange={field.onChange} label='Kích hoạt' />
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* Permissions Table Component */}
                <div className='w-full lg:w-[70%] h-full overflow-hidden shadow-sm'>
                    <PermissionTable menuData={menuData} value={menuPermissions} onChange={setMenuPermissions} />
                </div>
            </form>
        </>
    )
}
