import { useLocation } from 'react-router-dom'
import { usePermissionStore } from '~/stores/permission.store'

export const usePermission = () => {
    const { permissions } = usePermissionStore()

    const location = useLocation()
    const path = location.pathname.split('?')[0]

    // Tìm key quyền khớp với path
    const matchedKey = Object.keys(permissions).find((key) => path.startsWith(key))
    const perm = matchedKey ? permissions[matchedKey] : null

    return {
        perm,
        canView: perm?.view ?? false,
        canAdd: perm?.create ?? false,
        canEdit: perm?.edit ?? false,
        canDelete: perm?.delete ?? false
    }
}
