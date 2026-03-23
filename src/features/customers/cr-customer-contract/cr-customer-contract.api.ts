import http from '~/config/axios.config'
import type { SuccessResponseAction } from '~/types/api-response.api'
import type { CustomerContractFormType } from './cr-customer-contract.schema'
import type {
    ContractDashboardDataResType,
    ContractPaymentSummaryResType,
    CustomerContractResType
} from './cr-customer-contract.type'

export const customerContractApi = {
    getAll: ({ isActived }: { isActived?: number }) =>
        http
            .get<CustomerContractResType[]>('/crm/CustomerContracts', {
                params: {
                    isActived
                }
            })
            .then((res) => res.data),

    getTotal: () =>
        http.get<ContractDashboardDataResType>('/crm/CustomerContracts/GetReportTotal').then((res) => res.data),

    getPaymentSummary: () =>
        http
            .get<ContractPaymentSummaryResType>('/crm/CustomerContracts/GetContractPaymentSummary')
            .then((res) => res.data),

    getById: (id: number) => http.get<CustomerContractResType>('/crm/CustomerContracts/' + id).then((res) => res.data),

    create: (data: CustomerContractFormType) => http.post<SuccessResponseAction>('/crm/CustomerContracts', data),
    update: (id: number, data: CustomerContractFormType) =>
        http.put<SuccessResponseAction>('/crm/CustomerContracts/' + id, data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/crm/CustomerContracts/${id}`),
    toggleStatus: (id: number, data: { isActived: 1 | 2 }) => http.put<SuccessResponseAction>(`/crm/CustomerContracts/${id}`, data)
}
