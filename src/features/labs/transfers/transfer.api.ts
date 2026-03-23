import http from '~/config/axios.config'
import type {
    CreateSampleTransferReqType,
    GetAllQuotationBySampleTransferResType,
    GetTransferByQuotationIdResType,
    ReportQuotationBySampleTransferResType,
    SampleTransferResType,
    UpdateSampleTransferReqType
} from './transfer.type'

export const transferApi = {
    getAll: (startDate?: number, endDate?: number, departmentId?: number, isDescending?: boolean) =>
        http
            .get<SampleTransferResType[]>('/CRM/SampleTransfer', {
                params: {
                    startDate,
                    endDate,
                    DepartmentId: departmentId,
                    IsDescending: isDescending
                }
            })
            .then((res) => res.data),

    getReportQuotationBySampleTransfer: (startDate?: number, endDate?: number) =>
        http
            .get<ReportQuotationBySampleTransferResType[]>('/crm/SampleTransfer/ReportQuotationBySampleTransfer', {
                params: {
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    getAllQuotationBySampleTransfer: (status?: number, startDate?: number, endDate?: number) =>
        http
            .get<GetAllQuotationBySampleTransferResType[]>(
                `/crm/SampleTransfer/GetAllQuotationBySampleTransfer${status ? `?Status=${status}` : ''}`,
                {
                    params: {
                        startDate,
                        endDate
                    }
                }
            )
            .then((res) => res.data),

    getTransferByQuotationId: (quotationId: number, departmentId?: number) =>
        http
            .get<GetTransferByQuotationIdResType>(`crm/SampleTransfer/TransferByQuotationId/${quotationId}`, {
                params: {
                    DepartmentId: departmentId
                }
            })
            .then((res) => res.data),

    create: (data: CreateSampleTransferReqType) => {
        return http.post('/CRM/SampleTransfer', data)
    },

    update: (id: number, data: UpdateSampleTransferReqType) => {
        return http.put(`/CRM/SampleTransfer/${id}`, data)
    },
    delete: (id: number) => {
        return http.delete(`/CRM/SampleTransfer/${id}`)
    },

    approvedSampleTransfer: (id: number) => {
        return http.put(`/crm/SampleTransfer/ApprovedSampleTransfer?transferId=${id}`)
    },

    getById: (id: number) => http.get<SampleTransferResType>(`/CRM/SampleTransfer/${id}`).then((res) => res.data),

    downFile: (quotationId: number, isdowload: boolean) => {
        return http.get(`/crm/SampleTransfer/file`, {
            params: {
                isdowload,
                quotationId
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    }
}
