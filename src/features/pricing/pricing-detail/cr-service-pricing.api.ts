import http from '~/config/axios.config'
import type { CusServicePricingFormData } from '../cr-sercive-pricing-form.schema'

export const customerServicesPricingDetailApi = {
    create: (data: CusServicePricingFormData) => http.post('/crm/ServicesPricingDetail', data).then((res) => res.data),
    update: (id: number, data: CusServicePricingFormData) => http.put(`/crm/ServicesPricingDetail/${id}`, data).then((res) => res.data),
}
