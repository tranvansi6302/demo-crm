import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const transferSchema = () => {
    const t = useTrans()
    return z.object({
        documentNo: z.optional,
        version: z.optional,
        effectiveDate: z.optional
    })
}
