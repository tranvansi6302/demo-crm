import type z from 'zod'
import type { cusGroupSchema } from './cr-define-group.schema'

export interface CusGroupResType {
    id: string
    cusGroupName: string
    isActived: boolean
}

export interface CusGroupFormReqType extends z.infer<ReturnType<typeof cusGroupSchema>> { }
