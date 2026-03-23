import type z from 'zod'
import type { nationSchema } from './hr-define-nation.schema'

export interface NationResType {
    id: number
    nationName: string
}

export interface NationFormReqType extends z.infer<ReturnType<typeof nationSchema>> {}
