import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const degreeSchema = () => {
    const t = useTrans()
    return z.object({
        degreeName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_DEGREE_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_DEGREE_VAL_NAME_MAX'))
    })
}
