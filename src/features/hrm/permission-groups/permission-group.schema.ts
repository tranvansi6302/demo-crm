import { z } from 'zod'

export const permissionGroupSchema = z.object({
    groupName: z.string().min(1, 'Tên nhóm quyền không được để trống'),
    groupDescription: z.string().optional(),
    groupDefault: z.boolean().optional(),
    // companyId: z.number().min(1, 'Vui lòng chọn công ty'),
    companyId: z.number().optional(),
    menuPermissions: z
        .array(
            z.object({
                menuId: z.number(),
                permission: z.number()
            })
        )
        .optional(),
    isActived: z.boolean().optional()
})

export type PermissionGroupFormData = z.infer<typeof permissionGroupSchema>
