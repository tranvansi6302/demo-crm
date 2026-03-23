import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const defineFileCateSchema = () => {
    const t = useTrans()

    return z.object({
        name: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập tên danh mục file'))
            .max(128, t('Nội dung nhập vượt quá 128 ký tự')),
        description: z
            .string()
            .trim()
            .max(128, t('Nội dung nhập vượt quá 128 ký tự')).optional(),
        isActived: z.boolean()
    })
}

