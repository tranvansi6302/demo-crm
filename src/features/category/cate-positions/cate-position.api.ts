import http from '~/config/axios.config'
import type z from 'zod'
import type { positionSchema } from './cate-position.schema'
import type { PositionResType } from './cate-position.type'

export const positionApi = {
    getAll: () => http.get<PositionResType[]>('/define/Positions').then((res) => res.data),
    getById: (id: string) => http.get<PositionResType>(`/define/Positions/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof positionSchema>>) => http.post('/define/Positions', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof positionSchema>>) =>
        http.put(`/define/Positions/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/Positions/${id}`).then((res) => res.data)
}
