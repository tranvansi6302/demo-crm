import { useEffect, useState } from 'react'
import { quotationApi } from '../../quotations/quotation.api'
import { useQuery } from '@tanstack/react-query'
import { QuotationConfirmation } from '../../quotations/quotation-add/quotation-confirmation'
import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'

function ViewQuotation({
    idQuotation,
    openView,
    setOpenView,
    // idCustomer,
    onCreateReceipt
}: {
    idQuotation: number
    openView: boolean
    setOpenView: (val: boolean) => void
    idCustomer?: number
    onCreateReceipt?: (id: number, idCustomer: number) => void
}) {
    const [selectedServices, setSelectedServices] = useState<any[]>([]) // Danh sách objects dịch vụ

    const { data: detailQuotation } = useQuery({
        queryKey: ['detail-quotation', idQuotation],
        queryFn: () => quotationApi.getById(idQuotation),
        enabled: !!idQuotation
    })

    const { data: services = [] } = useQuery({
        queryKey: ['service-catalog'],
        queryFn: () =>
            customerServiceCatalogApi.getAll({
                isActived: 1
            })
    })

    const { data: customerDetail } = useQuery({
        queryKey: ['customer-detail', detailQuotation?.customerId],
        queryFn: () => customerCatalogApi.getById(detailQuotation?.customerId as number),
        enabled: !!detailQuotation?.customerId
    })

    useEffect(() => {
        const mappedServices = detailQuotation?.serviceQuotationDetail.map((item) => ({
            id: item.serviceId,
            servPrice: item.qdPrice,
            quantity: item.quantity,
            quotationName: item.qdContractorName,
            quotationPrice: item.qdContractorPrice,
            isUpdatedPricing: true
        }))

        setSelectedServices(mappedServices ?? [])
    }, [detailQuotation?.serviceQuotationDetail])

    return (
        <div>
            <QuotationConfirmation
                open={openView}
                onOpenChange={setOpenView}
                customerInfo={customerDetail}
                services={selectedServices}
                isView={true}
                servicesTree={services}
                discount={detailQuotation?.quotationDiscountTotal ?? 0}
                totalPrice={detailQuotation?.quotationTotal ?? 0}
                onConfirm={
                    onCreateReceipt
                        ? () => onCreateReceipt?.(detailQuotation?.id as number, detailQuotation?.customerId as number)
                        : undefined
                }
                onRemoveService={() => {}}
            />
        </div>
    )
}

export default ViewQuotation
