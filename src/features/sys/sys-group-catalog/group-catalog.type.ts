export interface GroupCatalogResType {
    groupId: number
    name: string
    description: string
    default: boolean
    company: {
        countryName: string | null
        ward: any | null
        departments: any[] | null
        positions: any[] | null
        companyPid: number
        taxCode: string | null
        name: string | null
        image: string | null
        tel: string | null
        email: string | null
        website: string | null
        founder: string | null
        ceo: string | null
        ceoImage: string | null
        ceoEmail: string | null
        ceoTel: string | null
        license: string | null
        countryId: string | null
        wardId: number | null
        address: string | null
        isActived: boolean
        id: number
    }
    isActived: boolean
    menuCatalogs: any[]
}

export interface GroupCatalogCreateReqType {
    groupName: string
    groupDescription?: string
    groupDefault?: boolean
    companyId: number
    isActived?: boolean
    menuPermissions?: Array<{
        menuId: number
        permission: number
    }>
}
