import http from '~/config/axios.config'
import type { MenuCatalogResType } from './menu-catalog.type'

export const menuCatalogApi = {
    getAll: ({ menuParentId, isActived, search }: { menuParentId?: boolean; isActived?: boolean; search?: string }) =>
        http
            .get<MenuCatalogResType[]>('/sys/MenuCatalog', {
                params: {
                    MenuParentId: menuParentId,
                    isActived,
                    Search: search
                }
            })
            .then((res) => res.data),

    // get all no param menu
    getAllNoParam: () => http.get<MenuCatalogResType[]>('/sys/MenuCatalog').then((res) => res.data),

    create: (data: any) => http.post('/sys/MenuCatalog', data).then((res) => res.data),

    update: (id: number, data: any) => http.put(`/sys/MenuCatalog/${id}`, data).then((res) => res.data),

    delete: (id: number) => http.delete(`/sys/MenuCatalog/${id}`).then((res) => res.data),

    getById: (id: number) => http.get<MenuCatalogResType>(`/sys/MenuCatalog/${id}`).then((res) => res.data)
}
