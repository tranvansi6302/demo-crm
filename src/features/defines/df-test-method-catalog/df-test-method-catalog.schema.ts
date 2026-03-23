import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const defineTestMethodSchema = () => {
    const t = useTrans()

    return z.object({
        tmCode: z.string().trim().min(1, t('ERP_ANALYSIS_METHOD_CODE_REQUIRED')).max(128, t('ERP_ANALYSIS_METHOD_CODE_MAX')),
        tmName: z.string().trim().min(1, t('ERP_ANALYSIS_METHOD_NAME_REQUIRED')).max(128, t('ERP_ANALYSIS_METHOD_NAME_MAX')),
        tmDescription: z.string().trim().max(128, t('ERP_ANALYSIS_METHOD_DESC_MAX')).optional(),
        isActived: z.boolean()
    })
}