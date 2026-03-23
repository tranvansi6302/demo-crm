import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const nationSchema = () => {
    const t = useTrans()
    return z.object({
        nationName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_NATION_VAL_NAME_REQUIRED'))
            .max(24, t('ERP_HR_NATION_VAL_NAME_MAX'))
    })
}
