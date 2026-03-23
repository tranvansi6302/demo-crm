export interface GeneralDepartmentResType {
    id: number
    departmentCode: string
    departmentName: string
    isActived: boolean
    departmentPid?: number | null
    childrens?: GeneralDepartmentResType[]
}

export { type GeneralDepartmentFormReqType } from './cate-general-department.schema'
