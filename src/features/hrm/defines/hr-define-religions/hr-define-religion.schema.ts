import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const religionSchema = () => {
    const t = useTrans()
    return z.object({
        religionName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_RELIGION_VAL_NAME_REQUIRED'))
            .max(24, t('ERP_HR_RELIGION_VAL_NAME_MAX'))
    })
}
