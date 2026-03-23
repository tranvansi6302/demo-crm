import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const employeeRoleSchema = () => {
    const t = useTrans()
    return z.object({
        empRoleCode: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_ROLE_VAL_CODE_REQUIRED'))
            .max(32, t('ERP_HR_EMP_ROLE_VAL_CODE_MAX')),
        empRoleName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_ROLE_VAL_NAME_REQUIRED'))
            .max(256, t('ERP_HR_EMP_ROLE_VAL_NAME_MAX'))
    })
}
