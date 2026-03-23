import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusServiceTypeSchema = () => {
    const t = useTrans()
    return z.object({
        stCode: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập mã phân loại chỉ tiêu'))
            .max(32, t('Mã phân loại chỉ tiêu không được vượt quá 32 ký tự')),
        stName: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập tên phân loại chỉ tiêu'))
            .max(128, t('Tên phân loại chỉ tiêu không được vượt quá 128 ký tự')),
        stDescription: z.string().trim().max(256, t('Mô tả chỉ tiêu không được vượt quá 256 ký tự')).optional(),
        isActived: z.boolean()
    })
}
