import type z from 'zod'
import type { defineTestMethodSchema } from './df-test-method-catalog.schema'

export interface DefineTestMethodResType {
    id: string
    tmName: string
    tmCode: string
    tmDescription: string
    isActived: number
}

export type DefineTestMethodFormType = z.infer<ReturnType<typeof defineTestMethodSchema>>


export interface DefineTestMethodReqType
    extends Omit<
        z.infer<ReturnType<typeof defineTestMethodSchema>>,
        'isActived'
    > {
    isActived: number
}
