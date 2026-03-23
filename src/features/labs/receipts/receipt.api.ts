import http from '~/config/axios.config'
import type {
    CreateSampleReceiptReqType,
    GetAllQuotationDetailByReceiptResType,
    ReceiptByQuotationIdResType,
    ReportQuotationBySampleReceiptResType,
    SampleReceiveResType
} from './receipt.type'

export const receiptApi = {
    getAll: (startDate?: number, endDate?: number, sampleCode?: string, isDescending?: boolean, IsActived?: number) =>
        http
            .get<SampleReceiveResType[]>('/crm/SampleReceipt', {
                params: {
                    startDate,
                    endDate,
                    SampleCode: sampleCode,
                    IsDescending: isDescending,
                    IsActived
                }
            })
            .then((res) => res.data),
    getAllQuotationByReceipt: (status?: number, startDate?: number, endDate?: number) =>
        http
            .get<GetAllQuotationDetailByReceiptResType[]>('/crm/SampleReceipt/GetAllQuotationBySampleReceipt', {
                params: {
                    Status: status,
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    getReceiptByQuotationId: (quotationId: number) =>
        http.get<ReceiptByQuotationIdResType>(`/crm/SampleReceipt/ReceiptByQuotationId/${quotationId}`).then((res) => res.data),

    getById: (id: number) => http.get<SampleReceiveResType>(`/crm/SampleReceipt/${id}`).then((res) => res.data),

    create: (data: CreateSampleReceiptReqType) => {
        return http.post('/crm/SampleReceipt', data)
    },
    update: (id: number, data: CreateSampleReceiptReqType) => {
        return http.put(`/crm/SampleReceipt/${id}`, data)
    },

    updateActive: (body: { id: number; data: any }) => {
        return http.put(`/crm/SampleReceipt/${body.id}`, body.data)
    },
    approvedSampleReceipt: (id: number) => {
        return http.put(`/crm/SampleReceipt/ApprovedSampleReceipt?receiptId=${id}`)
    },
    downFile: (id: number, uploadFileId?: number, isdowload: boolean = true) => {
        return http.get(`/crm/SampleReceipt/file`, {
            params: {
                isdowload,
                quotationId: id,
                uploadFileId: uploadFileId
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    },

    getReportQuotationBySampleReceipt: (startDate?: number, endDate?: number) =>
        http
            .get<ReportQuotationBySampleReceiptResType[]>('/crm/SampleReceipt/ReportQuotationBySampleReceipt', {
                params: {
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data)
}
