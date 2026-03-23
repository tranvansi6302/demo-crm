import type z from 'zod'
import http from '~/config/axios.config'
import type { topicSchema } from './co-define-topic.schema'
import type { TopicResType } from './co-define-topic.type'

export const topicApi = {
    getAll: (isActived?: boolean) => {
        const params = isActived !== undefined ? { isActived } : {}
        return http.get<TopicResType[]>('/hrm/TopicCatalog', { params }).then((res) => res.data)
    },
    getById: (id: string) => http.get<TopicResType>(`/hrm/TopicCatalog/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof topicSchema>>) => http.post('/hrm/TopicCatalog', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof topicSchema>>) =>
        http.put(`/hrm/TopicCatalog/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/TopicCatalog/${id}`).then((res) => res.data)
}
