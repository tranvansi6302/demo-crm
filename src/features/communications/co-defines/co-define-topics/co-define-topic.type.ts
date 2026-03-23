import type z from 'zod'
import type { topicSchema } from './co-define-topic.schema'

export interface TopicResType {
    id: number
    tpName: string
    tpCreatedDate: number
    isActived: boolean
}

export interface TopicFormReqType extends z.infer<ReturnType<typeof topicSchema>> {}
