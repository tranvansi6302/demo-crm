import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusStautsSchema = () => {
    const t = useTrans()
    return z.object({
        cusStatusName: z
            .string()
            .trim()
            .min(1, t('ERP_CR_STATUS_VAL_REQUIRED'))
            .max(100, t('ERP_CR_STATUS_VAL_MAX_LENGTH')),
        isActived: z.boolean()
    })
}
