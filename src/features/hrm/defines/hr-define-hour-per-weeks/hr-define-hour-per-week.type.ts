import type z from 'zod'
import type { hourPerWeekSchema } from './hr-define-hour-per-week.schema'

export interface HourPerWeekResType {
    id: number
    day: string
}

export interface HourPerWeekFormReqType extends z.infer<ReturnType<typeof hourPerWeekSchema>> {}
