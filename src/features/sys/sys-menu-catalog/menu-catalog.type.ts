export interface MenuCatalogResType {
    menuId: number
    permission: number | null
    canView: boolean | null
    canNew: boolean | null
    canEdit: boolean | null
    canDelete: boolean | null
    menuCatalogChildren: MenuCatalogResType[]
    menuPid: number
    menuName: string
    menuNameEn: string | null
    menuLink: string
    menuOrder: number
    menuIcon: string | null
    isActived: boolean
    id: number
}

export type MenuFormReqType = {
    menuPid: number
    menuName: string
    menuNameEn?: string
    menuLink: string
    menuOrder?: number
    isActived?: boolean
}
