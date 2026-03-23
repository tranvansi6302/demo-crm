import type z from 'zod'
import type { cusServiceTypeSchema } from './cr-service-type.schema'

export interface CusServiceTypeResType {
    id: number
    stCode: string
    stName: string
    stDescription: string
    stOrder: number
    isActived: number
}

export type CusServiceTypeFormType = z.infer<ReturnType<typeof cusServiceTypeSchema>>

export interface CusServiceTypeReqType
    extends Omit<z.infer<ReturnType<typeof cusServiceTypeSchema>>,
        'isActived'
    > {
    isActived: number
    stOrder?: number
}

