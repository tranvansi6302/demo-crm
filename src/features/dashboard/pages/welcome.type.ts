export interface GetQuotationReportSummaryResType {
    totalQuotations: number
    totalQuotationAmount: number
    totalCustomers: number
}

export interface StatusReportItem {
    isActived: number
    totalCount: number
    percentage: number
}

export interface GetServiceTypeReportResType {
    serviceTypeId: number
    serviceTypeName: string
    totalOrderCounts: number
}

// Employee
export interface Employee {
    employeeId: number
    empPlaceOfBirthName: string | null
    isActived: number | null
    bankName: string | null
    degreeName: string | null
    maritalStatusName: string | null
    nationName: string | null
    religionName: string | null
    empRoleName: string | null
    traMajName: string | null
    countryName: string | null
    employeeCompany: unknown | null
    ward: unknown | null
    wardV2: unknown | null
    employeeVerifies: unknown | null
    employeeCompanyDepartment: unknown | null
    isUserAccount: boolean
    userInfo: unknown | null

    empCitizenIdentity: string | null
    empCitizenIdentityDate: number | null
    empCitizenIdentityPlace: string | null
    empTaxCode: string | null

    empCode: string
    empFirstName: string
    empLastName: string
    empGender: number | null
    empBirthday: number | null
    empPlaceOfBirth: number | null
    empImage: string | null
    empTel: string | null
    empEmail: string | null
    empEducationLevel: number | null
    empJoinedDate: number | null

    companyId: number | null
    degreeId: number | null
    traMajId: number | null
    empAccountNumber: string | null
    bankId: number | null
    nationId: number | null
    religionId: number | null
    maritalId: number | null
    empRoleId: number | null
    countryId: number | null

    empPlaceOfResidenceAddress: string | null
    empPlaceOfResidenceWardId: number | null
    workModeId: number | null

    id: number
}
