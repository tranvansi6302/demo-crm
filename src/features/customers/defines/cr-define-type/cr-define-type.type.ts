import type z from 'zod'
import type { cusTypeSchema } from './cr-define-type.schema'

export interface CusTypeResType {
    id: string
    cusTypeName: string
    isActived: boolean
}

export interface CusTypeFormReqType extends z.infer<ReturnType<typeof cusTypeSchema>> { }
