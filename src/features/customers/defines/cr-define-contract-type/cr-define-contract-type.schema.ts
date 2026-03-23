import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const customerContractTypeSchema = () => {
    const t = useTrans()

    return z.object({
        name: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập tên loại hợp đồng'))
            .max(128, t('Nội dung nhập vượt quá 128 ký tự')),
        isActived: z.boolean()
    })
}
