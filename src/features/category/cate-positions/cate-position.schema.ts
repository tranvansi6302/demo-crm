import z from 'zod'

export const positionSchema = () => {
    return z.object({
        positionCode: z
            .string()
            .trim()
            .min(1, 'Mã vị trí/chức vụ không được để trống')
            .max(50, 'Mã vị trí/chức vụ không được vượt quá 50 ký tự'),
        positionName: z
            .string()
            .trim()
            .min(1, 'Tên vị trí/chức vụ không được để trống')
            .max(255, 'Tên vị trí/chức vụ không được vượt quá 255 ký tự')
    })
}

export type PositionFormReqType = z.infer<ReturnType<typeof positionSchema>>
