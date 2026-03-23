import type z from 'zod'
import type { employeeRoleSchema } from './hr-define-employee-role.schema'

export interface EmployeeRoleResType {
    id: number
    empRoleCode: string
    empRoleName: string
}

export interface EmployeeRoleFormReqType extends z.infer<ReturnType<typeof employeeRoleSchema>> {}
