import type z from 'zod'
import type { employeeVerifyInputSchema, employeeVerifySchema } from './hr-define-employee-verify.schema'

export interface EmployeeVerifyResType {
    id: number
    employeeVerifyId: number
    employeeId: number
    employee: {
        id: number
        empCode: string
        empFirstName: string
        empLastName: string
        empEmail: string
        empTel: string
        empImage: string
    }
    verImage: string
    userIdVerify: number
    verCreatedDate: number
    isActived: number
}

// Input type for form (allows boolean for isActived)
export type EmployeeVerifyFormInputType = z.input<ReturnType<typeof employeeVerifyInputSchema>>

// Output type (isActived is always number)
export type EmployeeVerifyFormReqType = z.output<ReturnType<typeof employeeVerifySchema>>
