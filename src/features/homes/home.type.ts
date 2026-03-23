export interface QdContractorPriceCountResType {
    qdContractorName: string
    qdContractorPriceCounts: number
}

export interface QuotationSummaryDataResType {
    totalQuotations: number
    totalQuotationAmount: number
    totalQuotationAmountBeforeTax: number
    totalCustomers: number
    totalDiscountAmount: number
    totalVatAmount: number
    totalSurchargeAmount: number
    totalContractorPrice: number
}

export interface CustomerRevenueResType {
    customerId: number
    customerName: string
    address: string
    telContact: string
    contactFax: string
    totalQuotations: number
    totalRevenue: number
}

export interface QuotationDetailResType {
    customerId: number
    customerName: string
    address: string | null
    telContact: string
    contactFax: string
    quotationDiscountTotal: number
    fastTestAmount: number
    urgentTestAmount: number
    surchargeAmount: number
    quotationCode: string
    quotationDate: number // Unix timestamp
    quotationTotal: number
    quotationTotalBeforeTax: number
    srCode: string
    isActived: number // Hoặc boolean tùy logic của bạn
    returnDate: number | null
    sampleCounts: number
    taxAmount: number
    totalContractorPrice: number
    taxValue: number
    amountReceivable: number
    totalSubcontractPrice: number
    groupDiscount: number
    groupTotal: number
    customerCode: string
    discountRate: number
    amountAfterDiscount: number
    // New fields
    groupTotalBeforeTax?: number
    groupSubTotal?: number
    groupAmountAfterDiscount?: number
    quotationPublicationCost?: number
}

export interface QuotationDetailCardResType {
    totalAmount: number // Tổng số tiền (Sau thuế)
    totalCustomers: number // Tổng số khách hàng
    totalVAT: number // Tổng tiền thuế
    totalDiscount: number // Tổng chiết khấu/giảm giá
}

export interface SrMinistryMameResType {
    srMinistryName: string
    receiptCounts: number
}

export interface ReportServiceGroupRevenueResType {
    servGroupId: number
    servGroupName: string
    totalAmount: number
    completedQuotationCount: number
}

export interface CustomerDetailResType {
    cusCompanyCode: string
    cusCompanyName: string
    taxCode: string
    address: string | null
    contactPhone: string
}

export interface ReportContractorDetailResType {
    srdCode: string
    srCode: string
    cusCompanyName: string
    sampleName: string
    serviceName: string
    qdPrice: number
    quantity: number
    qdPriceTotal: number
    qdContractorPrice: number
    qdContractorTotalPrice: number
    qdContractorName: string
}
