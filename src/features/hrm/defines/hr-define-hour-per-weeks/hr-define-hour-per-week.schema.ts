import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const hourPerWeekSchema = () => {
    const t = useTrans()
    return z.object({
        day: z.string().trim().min(1, t('ERP_HR_H_PER_WEEK_VAL_DAY_REQUIRED')).max(24, t('ERP_HR_H_PER_WEEK_VAL_DAY_MAX'))
    })
}
