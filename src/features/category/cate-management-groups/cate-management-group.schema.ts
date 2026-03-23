import z from 'zod'

export const managementGroupSchema = () => {
    return z.object({
        manGroupCode: z
            .string()
            .trim()
            .min(1, 'Mã nhóm quản lý không được để trống')
            .max(50, 'Mã nhóm quản lý không được vượt quá 50 ký tự'),
        manGroupName: z
            .string()
            .trim()
            .min(1, 'Tên nhóm quản lý không được để trống')
            .max(255, 'Tên nhóm quản lý không được vượt quá 255 ký tự'),
        isActived: z.boolean().default(true).optional()
    })
}

export type ManagementGroupFormReqType = z.infer<ReturnType<typeof managementGroupSchema>>
