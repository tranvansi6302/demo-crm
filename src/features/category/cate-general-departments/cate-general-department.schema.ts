import z from 'zod'

export const generalDepartmentSchema = () => {
    return z.object({
        departmentCode: z
            .string()
            .trim()
            .min(1, 'Mã phòng ban không được để trống')
            .max(50, 'Mã phòng ban không được vượt quá 50 ký tự'),
        departmentName: z
            .string()
            .trim()
            .min(1, 'Tên phòng ban không được để trống')
            .max(255, 'Tên phòng ban không được vượt quá 255 ký tự'),
        isActived: z.boolean().default(true).optional(),
        departmentPid: z.number().optional()
    })
}

export type GeneralDepartmentFormReqType = z.infer<ReturnType<typeof generalDepartmentSchema>>
