import z from 'zod'

export const topicSchema = () => {
    return z.object({
        tpName: z.string().min(1, 'Tên chủ đề không được để trống').max(100, 'Tên chủ đề không được vượt quá 100 ký tự'),
        isActived: z.boolean().default(true).optional()
    })
}

export type TopicFormReqType = z.infer<ReturnType<typeof topicSchema>>
