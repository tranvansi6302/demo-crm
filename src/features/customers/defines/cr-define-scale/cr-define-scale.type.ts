import type z from 'zod'
import type { cusScaleSchema } from './cr-define-scale.schema'

export interface CusScaleResType {
    id: string
    cusScaleName: string
    isActived: boolean
}

export interface CusScaleFormReqType extends z.infer<ReturnType<typeof cusScaleSchema>> { }
