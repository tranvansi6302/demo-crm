import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

// Input schema for form (accepts boolean or number for isActived)
export const employeeVerifyInputSchema = () => {
    const t = useTrans()
    return z.object({
        employeeId: z.number().min(1, t('ERP_EMP_VERIFY_VAL_EMPLOYEE_REQUIRED')),
        verImageBase64: z.string().optional(),
        isActived: z.union([z.boolean(), z.number()]).optional().default(true)
    })
}

// Output schema (transforms boolean to number)
export const employeeVerifySchema = () => {
    return employeeVerifyInputSchema().transform((data) => ({
        ...data,
        isActived: typeof data.isActived === 'boolean' ? (data.isActived ? 1 : 0) : data.isActived ?? 1
    }))
}
