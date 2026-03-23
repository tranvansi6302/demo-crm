export interface ReportEmployeeTotalResType {
    employeeTotal: number
    inactiveEmployeesTotal: number
    activeEmployeesTotal: number
    deletesEmployeesTotal: number
    activeEmployeesMaleTotal?: number
    activeEmployeesFemaleTotal?: number
}

export interface ReportEmployeeDepartmentResType {
    id: number
    code: string
    name: string
    total: number
}

// Role
export interface ReportEmployeeRoleResType {
    id: number
    code: string
    name: string
    total: number
}

// TraMajor Report
export interface ReportEmployeeTraMajorResType {
    id: number
    name: string
    total: number
}

// Degree Report
export interface ReportEmployeeDegreeResType {
    id: number
    name: string
    total: number
}
