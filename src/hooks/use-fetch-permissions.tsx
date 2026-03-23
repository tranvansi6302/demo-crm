import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { menuCatalogApi } from '~/features/sys/sys-menu-catalog/menu-catalog.api'
import { useAuthStore } from '~/stores/auth.store'
import { usePermissionStore } from '~/stores/permission.store'
import { buildPermissionMap } from '~/utils/permission-mapper'


const fetchMenu = async () => {
    return await menuCatalogApi.getAllNoParam()
}

export const useFetchPermissions = () => {
    const { info } = useAuthStore()

    const setPermissions = usePermissionStore((s) => s.setPermissions)

    const query = useQuery({
        queryKey: ['menuPermissions', info],
        queryFn: fetchMenu,
        enabled: !!info,

        select: (data) => {
            const map = buildPermissionMap(data || [])
            return {
                ...map,
                '/welcome': { view: true, create: true, edit: true, delete: true }
            }
        }
    })

    useEffect(() => {
        if (query.data) {
            setPermissions(query.data)
        }
    }, [query.data, setPermissions])

    return query
}
