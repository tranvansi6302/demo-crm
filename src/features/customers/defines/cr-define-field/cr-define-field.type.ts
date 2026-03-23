import type z from 'zod'
import type { fieldSchema } from './cr-define-field.schema'

export interface FieldResType {
    id: string
    cusFieldName: string
    isActived: boolean
}
export type FieldFormResType = z.infer<ReturnType<typeof fieldSchema>>

export interface FieldFormReqType extends z.infer<ReturnType<typeof fieldSchema>> { }
