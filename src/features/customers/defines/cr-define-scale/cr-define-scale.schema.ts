import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusScaleSchema = () => {
    const t = useTrans()
    return z.object({
        cusScaleName: z.string().trim().min(1, t('ERP_CR_SCALE_VAL_REQUIRED')).max(100, t('ERP_CR_SCALE_VAL_MAX_LENGTH')),
        isActived: z.boolean()
    })
}