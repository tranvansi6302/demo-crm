import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { quotationApi } from '../quotation.api'
import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import { QuotationConfirmation, type GroupFinancialDetails } from '../quotation-add/quotation-confirmation'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { Loader2 } from 'lucide-react'
import SuccessPopup from '~/components/customs/success-popup'

interface QuotationApproveDialogProps {
    id: number | null
    open: boolean
    setOpen: (open: boolean) => void
    targetStatus: number
}

export default function QuotationApproveDialog({ id, open, setOpen, targetStatus }: QuotationApproveDialogProps) {
    const [selectedServices, setSelectedServices] = useState<any[]>([])
    const [customerInfo, setCustomerInfo] = useState<any>(null)
    const [discount, setDiscount] = useState(0)
    const [totalPrice, setTotalPrice] = useState(0)
    const [publicationCost, setPublicationCost] = useState(0)
    const [showSuccess, setShowSuccess] = useState(false)

    const [groupAFinancials, setGroupAFinancials] = useState<GroupFinancialDetails | undefined>()
    const [groupBFinancials, setGroupBFinancials] = useState<GroupFinancialDetails | null>(null)

    // Data Queries
    const { data: detailQuotation, isLoading: isLoadingQuotation } = useQuery({
        queryKey: ['detail-quotation', id],
        queryFn: () => quotationApi.getDetailV2(id!),
        enabled: !!id && open
    })

    const { data: servicesTree, isLoading: isLoadingServices } = useQuery({
        queryKey: ['service-catalog-approve'],
        queryFn: () => customerServiceCatalogApi.getAll({ isActived: 1 }),
        enabled: open
    })

    // Process Data
    useEffect(() => {
        if (detailQuotation) {
            // Customer Info
            const customer = detailQuotation.customerCatalog
            if (customer) {
                const fullName =
                    customer.fullName?.replace('$', '') || [customer.firstName, customer.lastName].filter(Boolean).join(' ')
                setCustomerInfo({
                    ...customer,
                    fullName: fullName
                })
            }

            // Services
            if (detailQuotation.serviceQuotationDetail) {
                const mappedServices = detailQuotation.serviceQuotationDetail.map((item) => ({
                    id: item.serviceId,
                    servPrice: item.qdPrice,
                    quantity: item.quantity,
                    qdContractorName: item.qdContractorName,
                    qdContractorPrice: item.qdContractorPrice,
                    isUpdatedPricing: true
                }))
                setSelectedServices(mappedServices)
                setTotalPrice(detailQuotation.quotationTotal + (detailQuotation.quotationDiscountTotal || 0))
                setDiscount(detailQuotation.quotationDiscountTotal || 0)
                setPublicationCost(detailQuotation.quotationPublicationCost || 0)
            }
        }
    }, [detailQuotation])

    useEffect(() => {
        if (detailQuotation) {
            const data = detailQuotation
            const groups = data.serviceQuotationTaxGroupsDTO || []
            // Reset initial samples
            console.log('groups', groups)

            groups.forEach((group: any) => {
                // Assign to appropriate group based on groupName
                if (group.groupName && group.groupName.startsWith('A.')) {
                    setGroupAFinancials({
                        groupName: group.groupName,
                        subTotalTitle: group.subTotalTitle || 'Tổng phụ',
                        subTotal: group.subTotal || 0,
                        groupDiscountTitle: group.groupDiscountTitle || 'Giảm giá',
                        groupDiscount: group.groupDiscount || 0,
                        surchargeAmountTitle: group.surchargeAmountTitle || 'Phí phụ',
                        surchargeAmount: group.surchargeAmount || 0,
                        taxAmountTitle: group.taxAmountTitle || 'Thuế VAT (5%)',
                        taxAmount: group.taxAmount || 0,
                        groupTotalTitle: group.groupTotalTitle || 'Tổng tiền',
                        groupTotal: group.groupTotal || 0,
                        urgentTestAmountTitle: group.urgentTestAmountTitle || 'Test nhanh',
                        urgentTestAmount: group.urgentTestAmount || 0,
                        fastTestAmountTitle: group.fastTestAmountTitle || 'Test khẩn',
                        fastTestAmount: group.fastTestAmount || 0
                    })
                } else if (group.groupName && group.groupName.startsWith('B.')) {
                    setGroupBFinancials({
                        groupName: group.groupName,
                        subTotalTitle: group.subTotalTitle || 'Tổng phụ',
                        subTotal: group.subTotal || 0,
                        groupDiscountTitle: group.groupDiscountTitle || 'Giảm giá',
                        groupDiscount: group.groupDiscount || 0,
                        surchargeAmountTitle: group.surchargeAmountTitle || 'Phí phụ',
                        surchargeAmount: group.surchargeAmount || 0,
                        taxAmountTitle: group.taxAmountTitle || 'Thuế VAT (8%)',
                        taxAmount: group.taxAmount || 0,
                        groupTotalTitle: group.groupTotalTitle || 'Tổng tiền',
                        groupTotal: group.groupTotal || 0,
                        urgentTestAmountTitle: group.urgentTestAmountTitle || 'Test nhanh',
                        urgentTestAmount: group.urgentTestAmount || 0,
                        fastTestAmountTitle: group.fastTestAmountTitle || 'Test khẩn',
                        fastTestAmount: group.fastTestAmount || 0
                    })
                }
            })
        }
    }, [detailQuotation])

    const config = {
        1: {
            label: 'Duyệt báo giá',
            success: 'Duyệt báo giá thành công',
            fail: 'Duyệt báo giá thất bại',
            color: 'success'
        },
        0: {
            label: 'Chuyển về chờ duyệt',
            success: 'Chuyển về chờ duyệt thành công',
            fail: 'Chuyển về chờ duyệt thất bại',
            color: 'warning'
        },
        2: {
            label: 'Hủy đơn báo giá',
            success: 'Hủy đơn thành công',
            fail: 'Hủy đơn thất bại',
            color: 'error'
        }
    }[targetStatus] || {
        label: 'Xác nhận',
        success: 'Cập nhật thành công',
        fail: 'Cập nhật thất bại',
        color: 'primary'
    }

    // Approve Mutation
    const approveMutation = useMutation({
        mutationFn: (id: number) => quotationApi.approvedSampleQuotation(id),
        onSuccess: () => {
            // toastSuccess({ keyLang: config.success })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
            
            // reset api notifications
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
            setShowSuccess(true)
        },
        onError: () => {
            toastError({ keyLang: config.fail })
        }
    })

    const handleConfirm = () => {
        if (id) {
            approveMutation.mutate(id)
        }
    }

    if (open && (isLoadingQuotation || isLoadingServices)) {
        return (
            <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
                <div className='bg-white p-4 rounded flex items-col gap-3'>
                    <Loader2 className='w-6 h-6 animate-spin text-primary' />
                    <span>Đang tải báo giá...</span>
                </div>
            </div>
        )
    }

    if (!id) return null

    if (showSuccess) {
        return (
            <SuccessPopup
                open={true}
                onClose={() => {
                    setShowSuccess(false)
                    setOpen(false)
                }}
                title='Báo giá đã được duyệt thành công'
                description='Báo giá đã được chuyển tới giai đoạn tiếp theo.'
            />
        )
    }

    return (
        <QuotationConfirmation
            open={open}
            onOpenChange={setOpen}
            customerInfo={customerInfo}
            // cast to any to avoid strict type mismatch if QuotationServiceItemType is not perfectly aligned
            services={selectedServices as any}
            servicesTree={servicesTree as CusServiceCatalogResType[]}
            discount={discount}
            totalPrice={totalPrice}
            onConfirm={handleConfirm}
            groupAFinancials={groupAFinancials}
            groupBFinancials={groupBFinancials}
            quotationPublicationCost={publicationCost}
            isView
            confirmLabel={config.label}
            confirmColor={config.color}
        />
    )
}
