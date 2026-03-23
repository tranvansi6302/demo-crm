export interface SysUserResType {
    employeeInfo: {
        employeeId: number
        empTaxCode: string
        empCode: string
        empFirstName: string
        empLastName: string
        empPlaceOfBirth: number
        empImage: string | null
        empTel: string
        empEmail: string
    }
    employeeId: number
    isActived: boolean
    id: number
    groupUsersInfor: {
        groupId: number
        name: string
        description: string
        default: boolean
        isActived: boolean
        menuCatalogs: any[]
    }[]
}
