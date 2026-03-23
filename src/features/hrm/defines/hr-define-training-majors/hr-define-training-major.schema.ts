import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const trainingMajorSchema = () => {
    const t = useTrans()
    return z.object({
        trainingMajorName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_TRAIN_MAJOR_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_TRAIN_MAJOR_VAL_NAME_MAX'))
    })
}
