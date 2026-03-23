import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const defineUnitSchema = () => {
    const t = useTrans()

    return z.object({
        untName: z.string().trim().min(1, t('Vui lòng nhập tên đơn vị')).max(128, t('Vượt quá 128 ký tự')),
        isActived: z.boolean()
    })
}