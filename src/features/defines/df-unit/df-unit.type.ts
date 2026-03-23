import type z from 'zod'
import type { defineUnitSchema } from './df-unit.schema'

export interface DefineUnitResType {
    id: number
    untName: string
    isActived: number
}

export type DefineUnitFromType = z.infer<ReturnType<typeof defineUnitSchema>>

export interface DefineUnitReqType
    extends Omit<
        z.infer<ReturnType<typeof defineUnitSchema>>,
        'isActived'
    > {
    isActived: number
}