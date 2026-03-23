export interface SampleReturnResType {
    id: number
    quotationId: number
    sampleReceiptId: number
    receiptFileId?: number
    srCode?: string
    srtEmplId: number
    srtCreatedAt: number
    srtEmplApprovedId: number | null
    srApprovedDate: number | null
    srReceivedDate: number | null
    srIssueDate: number | null
    srtVersion: string | null
    srtDocumentNo: string | null
    srtEffectiveDate: number | null
    approvedDate: number | null
    returnDate: number | null
    isActived: number
    customerCatalog: {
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
        id: number
    }
    sampleReturnDetails: SampleReturnDetailsResType[]
    serviceQuotation?: {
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
        id: number
    }
}

export interface GetAllQuotationDetailByReturnResType {
    id: number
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
    sampleReceipts: {
        quotationId: number
    }[]
    sampleTransfers: any[]
    sampleReturns: any[]
    receiptFileId?: number
    sampleTransferId: number // ID của phiếu chuyển mẫu để tạo phiếu trả kết quả
    customerCatalog?: {
        firstName: string
        lastName: string
        companyName: string
        telContact: string
        address: string
        taxCode: string
        email: string
        companyTaxCode: string
        companyEmail: string
        companyAddress: string
        contactPerson: string
    }
}

export interface SampleReturnDetailsResType {
    sampleReturnId: number
    qdId: number
    servicesId: number
    srdCode: string
    srtdMethod: string | null
    srtdUnit: string | null
    srtdLodValue: string | null
    srtdResultValue: string | null
    srtdNote: string | null
    srtdEmplPerformId?: any
    srtdEmplPerformIds?: number[]
    srtdUpdateDate?: number
    id: number
}

export interface CreateSampleReturnDetailRequest {
    servicesId: number
    srdEmplId: number
    srdCode: string
    srdName: string
    srdParams: string
    srdState: string
    srdNote: string
}

export interface CreateSampleReturnReqType {
    quotationId: number
    srCode: string
    srEmplId: number
    srReceivedDate: number
    srIssueDate: number
    sampleReturnDetailRequests: CreateSampleReturnDetailRequest[]
}

// =============================================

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
    countryId: string | null
    typeId: number | null
    scaleId: number | null
    sourceId: number | null
    fieldId: number | null
    groupId: number | null
    statusId: number | null
    userId: number
    isActived: number
}

// ===== Sample Return Detail (nested + flat) =====
export interface SampleReturnDetail {
    id: number
    sampleReturnId: number
    qdId: number
    servicesId: number
    srdCode: string
    srtdMethod: string | null
    srtdUnit: string | null
    srtdLodValue: string | null
    srtdResultValue: string | null
    srtdNote: string | null
    srtdEmplPerformId: any
    srtdEmplPerformIds?: number[]
    isActived?: number
    sampleReturnEmplDetails?: {
        srtdEmplPerformId: number
    }[]
    servicesCatalog: {
        srtdMethod: string | null
        srtdUnit: string | null
        srtdLodValue: string | null
    }
}

export interface SampleReturnDetailView extends SampleReturnDetail {
    serviceName: string
}

// ===== Sample Return =====
export interface SampleReturn {
    id: number
    quotationId: number
    sampleReceiptId: number
    srtEmplId: number
    srtCreatedAt: number
    srtEmplApprovedId: number | null
    srtVersion: string | null
    srtDocumentNo: string | null
    srtEffectiveDate: number | null
    approvedDate: number | null
    returnDate: number | null
    isActived: number
    sampleReturnDetails: SampleReturnDetail[]
}

// ===== Service Quotation =====
export interface ServiceQuotation {
    id: number
    customerId: number
    quotationDate: number
    quotationDiscountTotal: number
    quotationTotal: number
    quotationAttachment: string | null
    cusTelContact: string
    cusContactPerson: string
    isActived: number
    emplApprovedId: number | null
    approvedDate: number | null
    emplId: number | null
    customerCatalog: CustomerCatalog
    sampleReceipts: unknown[]
    sampleTransfers: unknown[]
    sampleReturns: SampleReturn[]
}

// ===== Employee Info =====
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

export interface GetReturnByQuotationIdResType {
    id: number
    quotationId: number
    sampleReceiptId: number
    srtEmplId: number
    srtCreatedAt: number
    srtEmplApprovedId: number | null
    srtVersion: string | null
    srtDocumentNo: string | null
    srtEffectiveDate: number | null
    approvedDate: number | null
    returnDate: number | null
    isActived: number
    employeeCreated: EmployeeInfo
    employeeApproved: EmployeeInfo | null
    serviceQuotation: ServiceQuotation
    sampleReturnDetails: SampleReturnDetailView[]
}

export interface ReportQuotationBySampleReturnResType {
    isActived: number
    totalCount: number
    percentage: number
}
