import type z from 'zod'
import type { religionSchema } from './hr-define-religion.schema'

export interface ReligionResType {
    id: number
    religionName: string
}

// Dùng chung cho form create và update
export interface ReligionFormReqType extends z.infer<ReturnType<typeof religionSchema>> {}
