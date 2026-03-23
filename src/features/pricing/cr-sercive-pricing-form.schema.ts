import { z } from 'zod'

export const cusServicePricingSchema = z.object({
    spName: z.string().min(1, 'Tên bảng giá không được để trống').max(128, 'Tên bảng giá vượt quá 128 kí tự'),


    spApplyDate: z.preprocess((val) => {
        const num = Number(val)
        return isNaN(num) ? 0 : num
    }, z.number().min(1, 'Vui lòng chọn ngày bắt đầu')),
    isActived: z.boolean().optional()
})

export type CusServicePricingFormData = z.infer<typeof cusServicePricingSchema>


export type CusServicePricingReq = Omit<z.infer<typeof cusServicePricingSchema>, 'isActived'> & {
    isActived: number
}