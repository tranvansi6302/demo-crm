import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const hourPerDaySchema = () => {
    const t = useTrans()
    return z
        .object({
            day: z.string().trim().min(1, t('ERP_HR_H_PER_DAY_VAL_SESSION_REQUIRED')).max(24, t('ERP_HR_H_PER_DAY_VAL_SESSION_MAX')),
            timeFrom: z
                .string()
                .trim()
                .regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, t('ERP_HR_H_PER_DAY_VAL_START_INVALID')),
            timeTo: z
                .string()
                .trim()
                .regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, t('ERP_HR_H_PER_DAY_VAL_END_INVALID'))
        })
        .refine((data) => data.timeFrom < data.timeTo, {
            message: t('ERP_HR_H_PER_DAY_VAL_START_LESS_END'),
            path: ['timeTo']
        })
}
