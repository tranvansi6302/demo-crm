import type z from 'zod'
import type { degreeSchema } from './hr-define-degree.schema'

export interface DegreeResType {
    id: number
    degreeName: string
}

// Dùng chung cho form create và update
export interface DegreeFormReqType extends z.infer<ReturnType<typeof degreeSchema>> {}
