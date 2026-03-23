import z from 'zod'

export const managementLevelSchema = () => {
    return z.object({
        manLevelCode: z
            .string()
            .trim()
            .min(1, 'Mã cấp bậc không được để trống')
            .max(50, 'Mã cấp bậc không được vượt quá 50 ký tự'),
        manLevelName: z
            .string()
            .trim()
            .min(1, 'Tên cấp bậc không được để trống')
            .max(255, 'Tên cấp bậc không được vượt quá 255 ký tự'),
        isActived: z.boolean().default(true).optional()
    })
}

export type ManagementLevelFormReqType = z.infer<ReturnType<typeof managementLevelSchema>>
