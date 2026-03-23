import http from '~/config/axios.config'
import type z from 'zod'
import type { managementLevelSchema } from './cate-management-level.schema'
import type { ManagementLevelResType } from './cate-management-level.type'

export const managementLevelApi = {
    getAll: (isActived?: boolean) => {
        const params = isActived !== undefined ? { isActived } : {}
        return http.get<ManagementLevelResType[]>('/define/ManagementLevel', { params }).then((res) => res.data)
    },
    getById: (id: string) => http.get<ManagementLevelResType>(`/define/ManagementLevel/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof managementLevelSchema>>) =>
        http.post('/define/ManagementLevel', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof managementLevelSchema>>) =>
        http.put(`/define/ManagementLevel/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/ManagementLevel/${id}`).then((res) => res.data)
}
