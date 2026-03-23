import type z from 'zod'
import type { defineFileCateSchema } from './df-file-cate.schema'

export interface DefineFileCateResType {
    id: string
    name: string
    description: string
    isActived: number
}


export type DefineFileCateFormType = z.infer<ReturnType<typeof defineFileCateSchema>>

export interface DefineFileCateReqType
    extends Omit<z.infer<ReturnType<typeof defineFileCateSchema>>,
        'isActived'
    > {
    isActived: number
}

