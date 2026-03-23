import type z from 'zod'
import type { trainingMajorSchema } from './hr-define-training-major.schema'

export interface TrainingMajorResType {
    id: number
    trainingMajorName: string
}

export interface TrainingMajorFormReqType extends z.infer<ReturnType<typeof trainingMajorSchema>> {}
