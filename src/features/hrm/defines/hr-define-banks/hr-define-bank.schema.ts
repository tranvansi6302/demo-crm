import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const bankSchema = () => {
    const t = useTrans()
    return z.object({
        bankName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_BANK_VAL_NAME_REQUIRED'))
            .max(24, t('ERP_HR_BANK_VAL_NAME_MAX'))
    })
}

export type BankFormResType = z.infer<ReturnType<typeof bankSchema>>
