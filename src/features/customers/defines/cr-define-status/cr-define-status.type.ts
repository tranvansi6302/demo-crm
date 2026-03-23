import type z from 'zod'
import type { cusStautsSchema, } from './cr-define-status.schema'

export interface CusStatusResType {
    id: string
    cusStatusName: string
    isActived: boolean
}

export interface CusStatusFormReqType extends z.infer<ReturnType<typeof cusStautsSchema>> { }
