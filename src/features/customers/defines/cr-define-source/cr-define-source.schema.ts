import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusSourceSchema = () => {
    const t = useTrans()

    return z.object({
        cusSourceName: z
            .string()
            .trim()
            .min(1, t('ERP_CR_SOURCE_VAL_REQUIRED'))
            .max(100, t('ERP_CR_SOURCE_VAL_MAX_LENGTH')),
        isActived: z.boolean()
    })
}
