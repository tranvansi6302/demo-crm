export interface ProcessStatisticResType {
    overview: {
        totalQuotations: number
        completedQuotations: number
        processingQuotations: number
        canceledQuotations: number
    }
    timeStats: {
        quotationsByMonth: {
            month: string
            count: number
            totalAmount: number
        }[]
    }
    employeeStats: {
        employeeId: number
        employeeName: string
        totalHandled: number
        completedCount: number
        processingCount: number
        canceledCount: number
        totalRevenue: number
    }[]
    customerStats: {
        totalCustomers: number
        customersWithMultipleQuotations: number
    }
    serviceStats: {
        serviceTypeId: number
        serviceTypeName: string
        quotationCount: number
        totalRevenue: number
    }[]
    dataQualityStats: {
        missingEmployee: number
        missingServiceType: number
        zeroValueQuotations: number
    }
}




export interface QuotationMonthlyStatisticResType {
    year: number
    month: number
    monthLabel: string
    totalQuotations: number
    totalCreated: number
    totalProcessing: number
    totalCompleted: number
    totalDeleted: number
}


export interface QuotationByEmployeeStatisticResType {
    employeeId: number
    employeeCode: string
    employeeName: string
    totalQuotations: number
}

export interface GetReportQuotationByCustomerResType {
    totalQuotations: number
    canceledQuotations: number,
    processingQuotations: number,
    completedQuotations: number
    totalCustomers: number,
    customersWithMultipleQuotations: number
}


export interface GetReportTopCustomerQuotationResType {
    customerId: number,
    customerName: string,
    totalQuotations: number
}

export interface GetReportPendingWorkflowCountsResType {
    pendingSampleQuotations: number,       //Tổng số những phiếu ở phiếu chuyển kết quả chưa được duyệt
    pendingSampleReceipts: number,         //Tổng số phiếu nhận mẫu chờ xử lý
    pendingSampleTransfers: number,        //Tổng số phiếu chuyển mẫu chờ xử lý
    pendingSampleReturns: number,          //Tổng số những phiếu ở phiếu chuyển kết quả chưa được duyệt
    pendingTestItems: number
    
    waitSampleReceipts: number
    waitSampleReturns: number
    waitSampleTransfers: number
}

export interface GetTrackSampleReceiptResType {
    cosmetic: number | null
    food: number | null
    cleanWater: number | null
    drinkingWater: number | null
    ice: number | null
    packaging: number | null
    animalFeed: number | null
    detergent: number | null
    wasteWater: number | null
    surfaceWater: number | null
    groundWater: number | null
    ambientAir: number | null
    emissionGas: number | null
    soil: number | null
    waste: number | null
    sludge: number | null

    physChemCriteriaNames: string[] | null
    physChemTotalCount: number | null
    physChemMetalCount: number | null

    microCriteriaNames: string[] | null
    microCount: number | null

    chromatographyCriteriaNames: string[] | null
    chromatographyTotalCount: number | null
    chromatographyHplcCount: number | null
    chromatographyGcFidCount: number | null
    chromatographyGcMsCount: number | null

    subcontractCriteriaNames: string[] | null
    subcontractCount: number | null
    subcontractorName: string | null

    qthtCount: number | null
    qthtVibration: number | null

    totalCriteria: number | null
    totalCriteriaTkm: number | null

    purpose: string | null
    note: string | null

    no: number
    sampleReceivedDate: string
    resultReturnDate: string | null

    customerCode: string
    sampleCode: string
    resultDocumentNo: string

    customerName: string
    senderName: string | null
    sampleName: string

    quotationId: number | null
}