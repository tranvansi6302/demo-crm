import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const contractTypeSchema = () => {
    const t = useTrans()

    return z.object({
        contractTypeCode: z
            .string()
            .trim()
            .min(1, t('ERP_HR_CONTRACT_TYPE_VAL_CODE_REQUIRED'))
            .max(32, t('ERP_HR_CONTRACT_TYPE_VAL_CODE_MAX')),
        contractTypeName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_CONTRACT_TYPE_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_CONTRACT_TYPE_VAL_NAME_MAX'))
    })
}
