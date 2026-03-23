import { z } from 'zod'

export const degreeSchema = () =>
    z.object({
        degreeName: z.string().min(1, 'Degree name is required')
    })
