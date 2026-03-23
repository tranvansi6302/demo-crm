import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const maritalSchema = () => {
    const t = useTrans()
    return z.object({
        maritalName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_MARITAL_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_MARITAL_VAL_NAME_MAX'))
    })
}
