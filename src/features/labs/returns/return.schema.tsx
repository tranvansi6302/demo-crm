import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const returnSchema = () => {
    const t = useTrans()
    return z.object({
        returnDate: z.optional
    })
}
