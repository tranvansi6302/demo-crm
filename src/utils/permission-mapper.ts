import type { MenuCatalogResType } from '~/features/sys/sys-menu-catalog/menu-catalog.type'

export interface PermissionMap {
    [key: string]: {
        view: boolean
        create: boolean
        edit: boolean
        delete: boolean
    }
}
export const buildPermissionMap = (menus: MenuCatalogResType[] = []) => {
    const map: PermissionMap = {}

    const traverse = (menu: MenuCatalogResType) => {
        if (menu.menuLink && menu.menuLink !== '#') {
            map[menu.menuLink] = {
                view: menu.canView || false,
                create: menu.canNew || false,
                edit: menu.canEdit || false,
                delete: menu.canDelete || false
            }
        }

        if (menu.menuCatalogChildren?.length) {
            menu.menuCatalogChildren.forEach(traverse)
        }
    }

    menus.forEach(traverse)

    return map
}
