// Reconstructing quotation.type.ts to fix missing file issues and add new types

export interface ReportQuotationResType {
    isActived: number
    totalQuotation: number
    quotationCreated: number
    quotationApproved: number
    quotationDeleted: number
    quotationAmount: number
    quotationCompleted: number
    sampleReceiving: number
    sampleReceived: number
    sampleReceiptPercent: number
    sampleTransfering: number
    sampleTransfered: number
    sampleTransferPercent: number
    sampleReturnProcessing: number
    sampleReturnPercent: number
    totalQuotationProcesscing: number
}

export interface QuotationResType {
    id: number
    customerId: number
    quotationDate: number
    quotationTotal: number
    quotationDiscountTotal: number
    isActived: number
    quotationCode: string
    customerCatalog: {
        id: number
        fullName: string
        telContact: string
        address: string
        companyName?: string
        [key: string]: any
    }
    // Add other fields as discovered from usage
    createdAt?: number | string
    [key: string]: any

    receiptFileId: number
}

// Stubbing request types which were missing but imported
export interface CreateQuotationReqType {
    [key: string]: any
}

export interface GetAllSampleReciveDetailWithServiceParentResType {
    [key: string]: any
}

export interface QuotationExecutionHistoryResType {
    processType: number
    processName: string
    createdEmployeeId: number
    createdEmployeeName: string
    createdDepartmentId: number
    createdDepartmentName: string
    createdAt: number
    approvedEmployeeId: number
    approvedEmployeeName: string
    approvedDepartmentId: number
    approvedDepartmentName: string
    approvedAt: number
}

export interface QuotationServiceItemType {
    id: number
    servPrice: number
    quantity?: number
    qdContractorName?: string
    qdContractorPrice?: number
    isUpdatedPricing?: boolean
}
