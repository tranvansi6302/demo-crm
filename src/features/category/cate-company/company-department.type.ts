export interface CompanyDepartmentResType {
    departmentInfo: {
        departmentCode: string
        departmentName: string
        isActived: boolean
        id: number
    }
    childrens?: CompanyDepartmentResType[]
    companyId: number
    departmentId: number
    isActived: boolean
    id: number
    ccId: number
}
