import type z from 'zod'
import type { hourPerDaySchema } from './hr-hour-per-day.schema'

export interface HourPerDayResType {
    id: number
    day: string
    timeFrom: string
    timeTo: string
}

export interface HourPerDayFormReqType extends z.infer<ReturnType<typeof hourPerDaySchema>> {}
