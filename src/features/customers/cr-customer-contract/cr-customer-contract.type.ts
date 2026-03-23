export interface ContractsType {
    id: number
    name: string | null
    isActived: number
}

export interface CustomerContractResType {
    id: number
    contractNumber: string
    title: string
    name: string | null
    contractsTypeId: number
    contractsType: ContractsType
    customerId: number
    attachmentUrl: string | null
    notes: string | null
    startDate: number
    endDate: number
    createdDate: number
    isActived: number
    employeeId: number | null
    payMedId: number | null
    ctPaymentPhase: number | null
    ctPaymentAmount: number | null
    ctActualPaymentDate: number | null
    ctInvoiceNumber: string | null
    ctInvoiceDate: number | null
    supplierId: number
    supplierCatalog: {
        name: string
    }
    employee: {
        empFirstName: string
        empLastName: string
        empTel: number
    }
}


export interface ContractDashboardDataResType {
    byStatus: ContractByStatus
    byType: ContractByType[]
    byCustomer: ContractByCustomer[]
    expiredStatistics: ExpiredStatistics
}

export interface ContractByStatus {
    contractsTotal: number
    inactiveContractsTotal: number
    activeContractsTotal: number
    deletesContractsTotal: number
}

export interface ContractByType {
    contractsTypeId: number
    contractsTypeName: string
    totalContracts: number
}

export interface ContractByCustomer {
    customerId: number
    customerCompanyName: string | null
    contactPerson: string | null
    totalContracts: number
}

export interface ExpiredStatistics {
    expiredCount: number
    nearlyExpiredCount: number
    activeCount: number
}

export interface ContractPaymentSummaryResType {
    upcomingPaymentCount: number
    overduePaymentCount: number
    totalPaymentAmount: number
    contracts: CustomerContractResType[]
}


