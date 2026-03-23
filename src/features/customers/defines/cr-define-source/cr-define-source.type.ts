import type z from 'zod'
import type { cusSourceSchema } from './cr-define-source.schema'

export interface CusSourceResType {
    id: string
    cusSourceName: string
    isActived: boolean
}

export interface CusSourceFormReqType extends z.infer<ReturnType<typeof cusSourceSchema>> { }
