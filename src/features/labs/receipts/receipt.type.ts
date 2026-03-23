export interface SampleReceiveResType {
    id: number
    quotationId: number
    srCode: string
    srEmplId: number
    srCreatedAt: number
    srEmplApprovedId: number | null
    srApprovedDate: number | null
    srReceivedDate: number | null
    srIssueDate: number | null
    srProductionPlace?: string | null
    srRegulationCompare?: string | null
    isActived: number
    receiptFileId?: number | null
    quotationFileId?: number | null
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
    employeeApproved: {
        empFirstName: string
        empLastName: string
        empCode: string
        empImage: string
        id: number
    }
    sampleReciveDetails: SampleReciveDetailsResType[]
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
        receiptFileId: number
    }
}

export interface GetAllQuotationDetailByReceiptResType {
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
    sampleReceipts: any[]
    sampleTransfers: any[]
    sampleReturns: any[]
    customerCatalog: CompanyPartner
}

interface CompanyPartner {
    id: number

    companyCode: string
    companyName: string
    companyTaxCode: string
    companyImage: string | null

    companyTel: string
    companyEmail: string
    companyWebsite: string

    firstName: string
    lastName: string
    gender: boolean
    birthday: number // unix timestamp (seconds)

    taxCode: string
    email: string
    telContact: string
    contactPerson: string
    contactFax: string

    companyAccountNumber: string
    address: string

    createdDate: number // unix timestamp (seconds)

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

export interface SampleReciveDetailsResType {
    sampleReceiptId: number
    servicesId: number
    srdEmplId: number
    srdCode: string
    srdName: string
    srdParams: string
    srdState: string
    srdNote: string
    srdAmount: string
    srdProductionPlace: string
    srdRegulationCompare: string
    servicesCatalog: any | null
    id: number
}

export interface CreateSampleReceiptDetailRequest {
    servicesId: number
    srdEmplId: number
    srdCode: string
    srdName: string
    srdParams: string
    srdState: string
    srdNote: string
    srdAmount: string
    srdProductionPlace: string
    srdRegulationCompare: string
}

export interface CreateSampleReceiptReqType {
    quotationId: number
    srCode: string
    srEmplId: number
    srReceivedDate: number
    srIssueDate: number
    srProductionPlace?: string
    srRegulationCompare?: string
    createSampleReceiptDetailRequests: CreateSampleReceiptDetailRequest[]
}

// ===== Sample Receive Detail =====
export interface SampleReceiveDetail {
    id: number
    sampleReceiptId: number
    servicesId: number
    srdEmplId: number | null
    srdCode: string
    srdName: string
    srdParams: string | null
    srdState: string | null
    srdNote: string | null
    srdAmount: string
    srdProductionPlace: string | null
    srdRegulationCompare: string | null
    servicesCatalog: unknown | null
}

// ===== Sample Receipt =====
export interface SampleReceipt {
    id?: number
    quotationId: number
    srCode: string
    srEmplId: number
    srCreatedAt: number
    srEmplApprovedId: number | null
    srApprovedDate: number | null
    srReceivedDate: number | null
    srIssueDate: number | null
    isActived: number
    sampleReciveDetails: SampleReceiveDetail[]
}

export interface ServiceQuotation {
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
    customerCatalog: CompanyPartner
    sampleReceipts: SampleReceipt[]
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

// ===== Root Response =====
export interface ReceiptByQuotationIdResType {
    id: number
    quotationId: number
    srCode: string
    srEmplId: number
    srCreatedAt: number
    srEmplApprovedId: number | null
    srApprovedDate: number | null
    srReceivedDate: number | null
    srIssueDate: number | null
    srProductionPlace?: string | null
    srRegulationCompare?: string | null
    srMinistryName?: string | null
    isActived: number
    receiptFileId?: number | null
    quotationFileId?: number | null
    customerCatalog: CompanyPartner
    sampleReciveDetails: SampleReceiveDetail[]
    serviceQuotation: ServiceQuotation
    employeeApproved: EmployeeInfo | null
    employeeCreated: EmployeeInfo
}

export interface ReportQuotationBySampleReceiptResType {
    isActived: number
    totalCount: number
    percentage: number
}
