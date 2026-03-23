import type z from 'zod'
import type { cusServiceGroupSchema } from './cr-service-group.schema'

export interface CusServiceGroupResType {
    id: string
    sgName: string
    isActived: number
}

export interface CusServiceGroupFormReqType extends z.infer<ReturnType<typeof cusServiceGroupSchema>> { }

export interface CusServiceGroupReqType
    extends Omit<z.infer<ReturnType<typeof cusServiceGroupSchema>>,
        'isActived'
    > {
    isActived: number
}
