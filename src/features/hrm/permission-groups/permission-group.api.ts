import type z from 'zod'
import http from '~/config/axios.config'
import type { permissionGroupSchema } from './permission-group.schema'

export const permissionGroupApi = {
    create: (data: z.infer<typeof permissionGroupSchema>) => http.post('/sys/GroupCatalog', data),
    getById: (id: number) => http.get(`/sys/GroupCatalog/${id}`),
    update: (id: number, data: z.infer<typeof permissionGroupSchema>) => http.put(`/sys/GroupCatalog/${id}`, data),
    delete: (id: number) => http.delete(`/sys/GroupCatalog/${id}`)
}
