export interface CreateSampleTransferDetailRequest {
    sampleTransferId: number
    sampleDetailId: number
    servicesId: number
    srdCode: string
    srdName: string
    srdReceivedDate: number
    srdIssueDate: number
    stdParams: string
    stdState: string
    stdNote: string
    storageCondition: string
    labFeedback: string
    sampleQuantity: number
    departmentId?: number
}

export interface CreateSampleTransferReqType {
    quotationId: number
    sampleReceiptId: number
    stEmplId: number
    stVersion: string
    stdocumentNo: string
    stEffectiveDate: number
    stCreatedAt: number
    isActived: number
    sampleTransferDetailRequests: CreateSampleTransferDetailRequest[]
}

export interface UpdateSampleTransferReqType {
    quotationId: number
    sampleReceiptId: number
    stEmplId: number
    stCreatedAt: number
    stVersion: string
    stdocumentNo: string
    stEffectiveDate: number
    stEmplApprovedId: number
    approvedDate: number
    isActived: number
    sampleTransferDetailRequests: CreateSampleTransferDetailRequest[]
}

export interface SampleTransferResType {
    id: number
    quotationId: number
    sampleReceiptId: number
    stEmplId: number
    stCreatedAt: number
    stEmplApprovedId: number | null
    stVersion: string | null
    stdocumentNo: string | null
    stEffectiveDate: number | null
    approvedDate: number | null
    isActived: number
    customerCatalog: any // Use specific type if available
    sampleTransferDetails: SampleTransferDetail[]
    serviceQuotation: {
        id: number
        isActived: number
    }
}

export interface GetAllQuotationBySampleTransferResType {
    id: number
    sampleReciveId: number
    customerId: number
    quotationDate: number
    quotationDiscountTotal: number
    quotationTotal: number
    quotationAttachment: string | null
    cusTelContact: string | null
    cusContactPerson: string | null
    isActived: number
    emplApprovedId: number | null
    approvedDate: number | null
    customerCatalog: any // Use specific type if available
    sampleReceipts: SampleReceipt[]
    sampleTransfers: any[]
    sampleReturns: any[]
}

export interface SampleReceipt {
    id: number
    quotationId: number
    srCode: string
    srEmplId: number
    srCreatedAt: number
    srEmplApprovedId: number | null
    srApprovedDate: number | null
    srReceivedDate: number
    srIssueDate: number
    isActived: number
    sampleReciveDetails: []
    employee: any | null
}

// ===============================================

export interface EmployeeInfo {
    empCitizenIdentity: string
    empCitizenIdentityDate: number
    empCitizenIdentityPlace: string
    empTaxCode: string
    empCode: string
    empFirstName: string
    empLastName: string
    empGender: boolean
    empBirthday: number
    empPlaceOfBirth: number
    empImage: string
    empTel: string
    empEmail: string
    empEducationLevel: string
    empJoinedDate: number
    companyId: number
    degreeId: number
    traMajId: number
    empAccountNumber: string
    bankId: number
    nationId: number
    religionId: number
    maritalId: number
    empRoleId: number | null
    countryId: string
    empPlaceOfResidenceAddress: string
    empPlaceOfResidenceWardId: number
    isActived: number
    workModeId: number | null
    id: number
}

export interface GetTransferByQuotationIdResType {
    id: number
    quotationId: number
    sampleReceiptId: number
    stEmplId: number
    stCreatedAt: number
    stEmplApprovedId: number | null
    stVersion: string | null
    stdocumentNo: string | null
    stEffectiveDate: number | null
    approvedDate: number | null
    isActived: number
    employeeCreated: EmployeeInfo
    employeeApproved: EmployeeInfo | null
    customerCatalog: CustomerCatalog
    sampleTransferDetails: SampleTransferDetail[]
    serviceQuotation: ServiceQuotation
}

interface CustomerCatalog {
    id: number
    companyCode: string | null
    companyName: string
    companyTaxCode: string
    companyImage: string | null
    companyTel: string
    companyEmail: string
    companyWebsite: string
    firstName: string
    lastName: string
    gender: boolean
    birthday: number
    taxCode: string
    email: string
    telContact: string
    contactPerson: string
    contactFax: string | null
    createdDate: number
    companyAccountNumber: string
    address: string
    partnerId: number
    wardId: number | null
    bankId: number | null
    countryId: number | null
    typeId: number | null
    scaleId: number | null
    sourceId: number | null
    fieldId: number | null
    groupId: number | null
    statusId: number | null
    userId: number
    isActived: number
}

export interface SampleTransferDetail {
    id: number
    sampleTransferId: number
    sampleDetailId: number
    servicesId: number
    srdCode: string
    srdName: string
    srReceivedDate: number | null
    srIssueDate: number | null
    stdParams: string
    stdState: string
    stdTestMethod: string
    stdNote: string
    storageCondition: string
    labFeedback: string
    sampleQuantity: number
    departmentId?: number
    departmentName?: string
    sampleReturnDetails?: SampleTransferServiceDetail[]
}

export interface SampleTransferServiceDetail {
    id: number
    serviceName: string
    departmentName: string
    srdCode: string
    // Add other fields if needed based on JSON, strictly serviceName is used for display
}

interface ServiceQuotation {
    id: number
    customerId: number
    quotationDate: number
    quotationDiscountTotal: number
    quotationTotal: number
    quotationAttachment: string | null
    cusTelContact: string
    cusContactPerson: string
    isActived: number
    emplApprovedId: number
    approvedDate: number | null
    emplId: number
    sampleReceipts: unknown[]
    sampleTransfers: unknown[]
    sampleReturns: unknown[]
}

export interface ReportQuotationBySampleTransferResType {
    isActived: number
    totalCount: number
    percentage: number
}
