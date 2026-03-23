import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const fieldSchema = () => {
    const t = useTrans()

    return z.object({
        cusFieldName: z
            .string()
            .trim()
            .min(1, t('ERP_CR_FIELD_VAL_REQUIRED'))
            .max(100, t('ERP_CR_FIELD_VAL_MAX_LENGTH')),
        isActived: z.boolean()
    })
}

