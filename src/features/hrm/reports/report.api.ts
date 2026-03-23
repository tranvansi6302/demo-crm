import type {
    ReportEmployeeDepartmentResType,
    ReportEmployeeDegreeResType,
    ReportEmployeeRoleResType,
    ReportEmployeeTotalResType,
    ReportEmployeeTraMajorResType
} from './report.type'
import http from '~/config/axios.config'

export const reportApi = {
    getEmployeeTotal: (companyId: number) =>
        http
            .get<ReportEmployeeTotalResType[]>('/hrm/EmployeeReport/GetEmployeeTotal', { params: { companyId } })
            .then((res) => res.data),
    getEmployeeDepartment: (companyId: number) =>
        http
            .get<ReportEmployeeDepartmentResType[]>('/hrm/EmployeeReport/GetEmployeeDepartment', { params: { companyId } })
            .then((res) => res.data),
    getEmployeeRole: (companyId: number) =>
        http
            .get<ReportEmployeeRoleResType[]>('/hrm/EmployeeReport/GetEmployeeRole', { params: { companyId } })
            .then((res) => res.data),
    getEmployeeTraMajor: (companyId: number) =>
        http
            .get<ReportEmployeeTraMajorResType[]>('/hrm/EmployeeReport/GetEmployeeTrainingMajor', { params: { companyId } })
            .then((res) => res.data),
    getEmployeeDegree: (companyId: number) =>
        http
            .get<ReportEmployeeDegreeResType[]>('/hrm/EmployeeReport/GetEmployeeDegree', { params: { companyId } })
            .then((res) => res.data)
}
