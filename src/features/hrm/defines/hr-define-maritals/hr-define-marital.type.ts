import type z from 'zod'
import type { maritalSchema } from './hr-define-marital.schema'

export interface MaritalResType {
    id: number
    maritalName: string
}

export interface MaritalFormReqType extends z.infer<ReturnType<typeof maritalSchema>> {}
