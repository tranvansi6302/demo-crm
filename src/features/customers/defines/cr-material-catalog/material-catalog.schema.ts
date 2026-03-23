import z from 'zod'
import { useTrans } from '~/hooks/use-trans'



export const materialSchema = () => {
    const t = useTrans()
    return z.object({
        materialsCode: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập mã nguyên vật liệu'))
            .max(32, t('Mã nguyên vật liệu không được vượt quá 32 ký tự')),
        unitName: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập đơn vị nguyên vật liệu'))
            .max(32, t('Đơn vị nguyên vật liệu không được vượt quá 32 ký tự')),
        materialsName: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập tên nguyên vật liệu'))
            .max(128, t('Tên nguyên vật liệu không được vượt quá 128 ký tự')),
        materialsDescription: z.string().trim().max(256, t('Mô tả chỉ tiêu không được vượt quá 256 ký tự')).optional(),
        isActived: z.boolean()
    })
}
