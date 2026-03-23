import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusServiceGroupSchema = () => {
    const t = useTrans()
    return z.object({
        sgName: z
            .string()
            .trim()
            .min(1, t('ERP_CR_TYPE_VAL_REQUIRED'))
            .max(100, t('ERP_CR_TYPE_VAL_MAX_LENGTH')),
        isActived: z.boolean()
    })
}
