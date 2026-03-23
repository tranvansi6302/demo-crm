import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const salaryStructureSchema = () => {
    const t = useTrans()
    return z.object({
        salaryStructCode: z
            .string()
            .trim()
            .min(1, t('ERP_HR_SALARY_VAL_CODE_REQUIRED'))
            .max(32, t('ERP_HR_SALARY_VAL_CODE_MAX')),
        salaryStructName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_SALARY_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_SALARY_VAL_NAME_MAX'))
    })
}
