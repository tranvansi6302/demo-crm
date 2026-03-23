import { ChevronDown, ChevronRight } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
// import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'

interface ReadonlyTreeNodeProps {
    node: CusServiceCatalogResType
    level: number
    onRemove?: (id: number) => void
    index?: number
    isView?: boolean
}

const ReadonlyTreeNode = ({ node, level, onRemove, index = 0, isView = false }: ReadonlyTreeNodeProps) => {
    const [isExpanded, setIsExpanded] = useState(true)
    const hasChildren = node.servCatalogChildren && node.servCatalogChildren.length > 0
    const stickyTop = hasChildren ? -1 : 0

    return (
        <div
            className={`flex flex-col ${
                level === 0 ? 'border-b border-dashed border-gray-200 pb-2 mb-2 last:border-0 last:mb-0 last:pb-0' : ''
            }`}
        >
            <div
                className={`flex flex-col md:flex-row md:items-center gap-2 px-2 -mx-2 rounded transition-colors ${
                    level === 0 ? 'px-4 pt-2 pb-1.5' : 'py-2 md:py-0.5'
                } ${level > 0 ? (index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50') : 'hover:bg-gray-100'} ${
                    hasChildren ? 'sticky z-10 bg-white' : ''
                }`}
                style={hasChildren ? { top: `${stickyTop}px` } : undefined}
            >
                {/* Top Row: Toggle + Name */}
                <div className='flex items-start gap-2 flex-1 min-w-0'>
                    {hasChildren ? (
                        <button
                            className='mt-0.5 h-5 w-5 flex items-center justify-center p-0 hover:bg-gray-200 rounded cursor-pointer text-gray-500 shrink-0'
                            onClick={() => setIsExpanded(!isExpanded)}
                            type='button'
                        >
                            {isExpanded ? <ChevronDown className='h-4 w-4' /> : <ChevronRight className='h-4 w-4' />}
                        </button>
                    ) : (
                        <span className='w-5 shrink-0' />
                    )}

                    <div className='flex flex-col md:flex-row md:items-center gap-1 md:gap-3 flex-1 min-w-0'>
                        <span
                            className={`text-sm wrap-break-word ${
                                level === 0 ? 'text-[14px] font-semibold text-primary' : 'text-gray-700'
                            }`}
                        >
                            {node.servName}
                        </span>
                        {level === 0 && node.servTypeInfo && (
                            <span className='text-[11px] md:text-xs text-primary font-medium'>
                                {`(Thuộc: ${node.servTypeInfo.stName})`}
                            </span>
                        )}
                    </div>
                </div>

                {/* Bottom Row (Mobile) / Right Side (Desktop): Price & Stats */}
                {!hasChildren ? (
                    <div className='flex flex-wrap md:grid md:grid-cols-[55px_110px_120px_110px_auto] items-center gap-x-4 gap-y-1 ml-7 md:ml-0 text-xs md:text-sm'>
                        {/* Quantity */}
                        <div className='flex md:justify-center text-gray-600 bg-gray-100 md:bg-transparent px-2 md:px-0 rounded'>
                            <span className='md:hidden mr-1'>SL:</span> {node.quantity ?? 1}
                        </div>

                        {/* servPrice */}
                        <div className='text-right text-primary font-medium md:font-normal md:-translate-x-[23px]'>
                            {node.servPrice?.toLocaleString('vi-VN') || 0} <span className='font-bold'>đ</span>
                        </div>

                        {/* Contractor Name */}
                        <div
                            className='w-full md:w-auto truncate md:text-right text-gray-500 md:text-gray-700 md:-translate-x-[23px]'
                            title={node.qdContractorName}
                        >
                            <span className='md:hidden'>Nhà thầu: </span>
                            {node.qdContractorName || '--'}
                        </div>

                        {/* Contractor Price */}
                        <div className='text-right text-primary font-semibold md:font-normal md:-translate-x-[23px]'>
                            <span className='md:hidden text-gray-400 font-normal mr-1'>Giá thầu:</span>
                            {node.qdContractorPrice?.toLocaleString('vi-VN') || 0} <span className='font-bold'>đ</span>
                        </div>
                    </div>
                ) : (
                    <div className='md:px-2'></div>
                )}
            </div>

            {/* Recursion - Giảm bớt padding left trên mobile để không bị quá hẹp */}
            {hasChildren && isExpanded && (
                <div className='ml-[10px] md:ml-[19px] pl-3 md:pl-4 border-l border-gray-200 flex flex-col'>
                    {node.servCatalogChildren!.map((child, idx) => (
                        <ReadonlyTreeNode
                            key={child.servCode ? `${child.servCode}-${child.id}` : String(child.id)}
                            node={child}
                            level={level + 1}
                            onRemove={onRemove}
                            index={idx}
                            isView={isView}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export interface GroupFinancialDetails {
    groupName: string
    subTotalTitle: string
    subTotal: number
    groupDiscountTitle: string
    groupDiscount: number
    surchargeAmountTitle: string
    surchargeAmount: number
    taxAmountTitle: string
    taxAmount: number
    groupTotalTitle: string
    groupTotal: number
    urgentTestAmountTitle: string
    urgentTestAmount: number
    fastTestAmountTitle: string
    fastTestAmount: number
}

interface QuotationConfirmationProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    customerInfo: any
    services: QuotationServiceItemType[]
    servicesTree?: CusServiceCatalogResType[]
    discount: number
    totalPrice: number
    onConfirm?: () => void
    onRemoveService?: (id: number) => void
    onDiscountChange?: (value: number) => void
    quotationPublicationCost?: number
    onPublicationCostChange?: (value: number) => void
    isView?: boolean
    confirmLabel?: string
    confirmColor?: any
    // New props for group financials
    groupAFinancials?: GroupFinancialDetails
    groupBFinancials?: GroupFinancialDetails | null
    onGroupAFinancialsChange?: (financials: GroupFinancialDetails) => void
    onGroupBFinancialsChange?: (financials: GroupFinancialDetails) => void
    groupACount?: number
    groupBCount?: number
}

const filterServicesTree = (tree: CusServiceCatalogResType[], selectedIds: Set<number>, serviceMap: Map<number, any>) => {
    return tree.reduce((acc, node) => {
        // Lọc con trước
        const filteredChildren =
            node.servCatalogChildren && node.servCatalogChildren.length > 0
                ? filterServicesTree(node.servCatalogChildren, selectedIds, serviceMap)
                : []

        const isSelected = selectedIds.has(node.id)

        if (isSelected || filteredChildren.length > 0) {
            const selectedService = serviceMap.get(node.id)
            acc.push({
                ...node,

                qdContractorName: selectedService?.qdContractorName ?? node.qdContractorName ?? '',
                qdContractorPrice: selectedService?.qdContractorPrice ?? node.qdContractorPrice ?? 0,
                servPrice: selectedService?.servPrice ?? node.servPrice,
                quantity: selectedService?.quantity ?? 1,
                // isUpdatedPricing: selectedService?.isUpdatedPricing ?? false,
                servCatalogChildren: filteredChildren
            })
        }

        return acc
    }, [] as any[])
}

const formatVND = (amount: number) => {
    return amount.toLocaleString('vi-VN')
}

// Component to render financial details section for a group
const GroupFinancialSection = ({
    financials,
    onChange,
    isView,
    itemCount
}: {
    financials: GroupFinancialDetails
    onChange?: (financials: GroupFinancialDetails) => void
    isView?: boolean
    itemCount?: number
}) => {
    console.log('financials quotation-confirmation.tsx', financials)
    const handleFieldChange = (field: keyof GroupFinancialDetails, value: number | string) => {
        if (onChange) {
            // Create the new financials object with the updated field
            const updatedFinancials = { ...financials, [field]: value }

            // Fields that affect the total calculation
            const numericFields = ['subTotal', 'surchargeAmount', 'groupDiscount', 'taxAmount']

            // If the changed field is one of the numeric fields that affect the total
            if (numericFields.includes(field as string) && typeof value === 'number') {
                const oldSubTotal = financials.subTotal
                const oldSurcharge = financials.surchargeAmount
                const oldBase = oldSubTotal + oldSurcharge
                const oldDiscount = financials.groupDiscount

                // Calculate implicit rate (if base > 0) to preserve percentage
                const implicitRate = oldBase > 0 ? oldDiscount / oldBase : 0

                let subTotal = field === 'subTotal' ? value : financials.subTotal
                let surcharge = field === 'surchargeAmount' ? value : financials.surchargeAmount
                let discount = field === 'groupDiscount' ? value : financials.groupDiscount
                let tax = field === 'taxAmount' ? value : financials.taxAmount

                // Recalculate Discount Amount if SubTotal or Surcharge Changed
                // to maintain the implicit rate (User Request: Keep % constant)
                if ((field === 'subTotal' || field === 'surchargeAmount') && implicitRate > 0) {
                    const newBase = subTotal + surcharge
                    discount = Math.round(newBase * implicitRate)
                    updatedFinancials.groupDiscount = discount
                }

                // Auto-calculate Tax if subTotal, surcharge, or discount changes
                // Logic: Tax = (SubTotal + Surcharge - Discount) * Rate
                // Only if we can extract a percentage from the title (e.g. "Thuế VAT (8%)")
                if (field !== 'taxAmount') {
                    const match = financials.taxAmountTitle.match(/(\d+)%/)
                    if (match) {
                        const rate = parseInt(match[1]) / 100
                        // Verify non-negative taxable base
                        const taxableBase = Math.max(0, subTotal + surcharge - discount)
                        tax = Math.round(taxableBase * rate)

                        console.log(
                            `[Auto-Calc Tax] Base: ${taxableBase} (Sub: ${subTotal} + Sur: ${surcharge} - Disc: ${discount}) * Rate: ${rate} = Tax: ${tax}`
                        )

                        updatedFinancials.taxAmount = tax
                    }
                }

                // Recalculate groupTotal
                // Total = (SubTotal + Surcharge - Discount) + Tax
                updatedFinancials.groupTotal = subTotal + surcharge - discount + tax
            }

            onChange(updatedFinancials)
        }
    }

    const renderEditableField = (
        labelField: keyof GroupFinancialDetails,
        label: string,
        valueField: keyof GroupFinancialDetails,
        value: number
    ) => (
        <div className='flex items-center justify-between gap-2'>
            {/* Editable Label */}
            {isView ? (
                <span className='text-sm text-gray-600'>{label}:</span>
            ) : (
                <input
                    className='text-sm text-gray-600 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent flex-1'
                    value={label}
                    onChange={(e) => handleFieldChange(labelField, e.target.value)}
                    placeholder='Tiêu đề'
                />
            )}

            {/* Editable Value */}
            {isView ? (
                <span className='font-medium text-gray-900 min-w-[100px] text-right'>
                    {formatVND(value)}
                    <span className='font-bold ml-0.5'>đ</span>
                </span>
            ) : (
                <div className='flex items-center gap-1'>
                    <input
                        className='w-[100px] text-right text-sm border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                        placeholder='0'
                        value={value === 0 ? '' : formatVND(value)}
                        onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '')
                            handleFieldChange(valueField, val ? parseInt(val) : 0)
                        }}
                    />
                    <span className='font-bold text-sm'>đ</span>
                </div>
            )}
        </div>
    )

    return (
        <div className='border-t border-gray-200 bg-gray-50/50 px-4 md:px-5 py-3'>
            <div className='flex items-center justify-between mb-3'>
                <h3 className='text-sm font-semibold text-purple-800'>{financials.groupName}</h3>
                {itemCount !== undefined && (
                    <span className='text-xs text-gray-500'>
                        Đã chọn: <strong className='text-gray-900'>{itemCount}</strong>
                    </span>
                )}
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-x-6 md:gap-y-2'>
                {/* Tổng phụ with TN/TK badge */}
                <div className='flex items-center justify-between gap-2'>
                    {/* Editable Label */}
                    {isView ? (
                        <span className='text-sm text-gray-600'>{financials.subTotalTitle}:</span>
                    ) : (
                        <input
                            className='text-sm text-gray-600 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent flex-1'
                            value={financials.subTotalTitle}
                            onChange={(e) => handleFieldChange('subTotalTitle', e.target.value)}
                            placeholder='Tiêu đề'
                        />
                    )}

                    {/* Editable Value with TN/TK badges */}
                    {isView ? (
                        <div className='flex items-center gap-2'>
                            <span className='font-medium text-gray-900 min-w-[100px] text-right'>
                                {formatVND(financials.subTotal)}
                                <span className='font-bold ml-0.5'>đ</span>
                            </span>
                            {financials.fastTestAmount > 0 && (
                                <span
                                    className='text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700 font-bold whitespace-nowrap'
                                    title='Test nhanh'
                                >
                                    Test nhanh
                                </span>
                            )}
                            {financials.urgentTestAmount > 0 && (
                                <span
                                    className='text-xs px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold whitespace-nowrap'
                                    title='Test khẩn'
                                >
                                    Test khẩn
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className='flex items-center gap-2'>
                            <div className='flex items-center gap-1'>
                                <input
                                    className='w-[100px] text-right text-sm border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                    placeholder='0'
                                    value={financials.subTotal === 0 ? '' : formatVND(financials.subTotal)}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, '')
                                        handleFieldChange('subTotal', val ? parseInt(val) : 0)
                                    }}
                                />
                                <span className='font-bold text-sm'>đ</span>
                            </div>
                            {financials.fastTestAmount > 0 && (
                                <span
                                    className='text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700 font-bold whitespace-nowrap'
                                    title='Test nhanh'
                                >
                                    Test nhanh
                                </span>
                            )}
                            {financials.urgentTestAmount > 0 && (
                                <span
                                    className='text-xs px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold whitespace-nowrap'
                                    title='Test khẩn'
                                >
                                    Test khẩn
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Group Discount with VND/% converter */}
                <div className='flex items-center justify-between gap-2'>
                    {/* Editable Label */}
                    {isView ? (
                        <span className='text-sm text-gray-600'>{financials.groupDiscountTitle}:</span>
                    ) : (
                        <input
                            className='text-sm text-gray-600 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent flex-1'
                            value={financials.groupDiscountTitle}
                            onChange={(e) => handleFieldChange('groupDiscountTitle', e.target.value)}
                            placeholder='Tiêu đề'
                        />
                    )}

                    {/* Editable Value with VND/% converter */}
                    {isView ? (
                        <div className='flex items-center gap-2'>
                            <span className='font-medium text-gray-900 min-w-[100px] text-right'>
                                {formatVND(financials.groupDiscount)}
                                <span className='font-bold ml-0.5'>đ</span>
                            </span>
                            {financials.subTotal + financials.surchargeAmount > 0 && financials.groupDiscount > 0 && (
                                <span className='text-xs text-gray-500'>
                                    (
                                    {Math.round(
                                        (financials.groupDiscount / (financials.subTotal + financials.surchargeAmount)) * 100
                                    )}
                                    %)
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className='flex items-center gap-1'>
                            {/* VND Input */}
                            <input
                                className='w-[70px] text-right text-xs border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                placeholder='0'
                                value={financials.groupDiscount === 0 ? '' : formatVND(financials.groupDiscount)}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '')
                                    handleFieldChange('groupDiscount', val ? parseInt(val) : 0)
                                }}
                            />
                            <span className='text-xs font-bold'>đ</span>
                            <span className='text-gray-400 text-xs mx-0.5'>|</span>
                            {/* % Input */}
                            {/* % Input */}
                            <input
                                className='w-[45px] text-right text-xs border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                placeholder='0'
                                value={
                                    financials.subTotal + financials.surchargeAmount > 0 && financials.groupDiscount > 0
                                        ? (() => {
                                              const percent =
                                                  (financials.groupDiscount /
                                                      (financials.subTotal + financials.surchargeAmount)) *
                                                  100
                                              // Show up to 2 decimals, remove trailing zeros
                                              return parseFloat(percent.toFixed(2)).toString()
                                          })()
                                        : ''
                                }
                                onChange={(e) => {
                                    // Allow typing decimals
                                    const val = e.target.value
                                    // Only update if valid number format or empty
                                    if (/^\d*\.?\d*$/.test(val)) {
                                        const percent = parseFloat(val) || 0
                                        if (percent >= 0 && percent <= 100) {
                                            const baseAmount = financials.subTotal + financials.surchargeAmount
                                            const discountAmount = Math.round((baseAmount * percent) / 100)
                                            handleFieldChange('groupDiscount', discountAmount)
                                        }
                                    }
                                }}
                            />
                            <span className='text-xs font-bold'>%</span>
                        </div>
                    )}
                </div>
                {renderEditableField(
                    'surchargeAmountTitle',
                    financials.surchargeAmountTitle,
                    'surchargeAmount',
                    financials.surchargeAmount
                )}
                {renderEditableField('taxAmountTitle', financials.taxAmountTitle, 'taxAmount', financials.taxAmount)}

                {/* Hidden TN/TK fields as per user request */}
                {/* {financials.fastTestAmount > 0 &&
                    renderEditableField(
                        'fastTestAmountTitle',
                        financials.fastTestAmountTitle,
                        'fastTestAmount',
                        financials.fastTestAmount
                    )} */}

                {/* {financials.urgentTestAmount > 0 &&
                    renderEditableField(
                        'urgentTestAmountTitle',
                        financials.urgentTestAmountTitle,
                        'urgentTestAmount',
                        financials.urgentTestAmount
                    )} */}

                {/* Group Total - Always show */}
                {renderEditableField('groupTotalTitle', financials.groupTotalTitle, 'groupTotal', financials.groupTotal)}
            </div>
        </div>
    )
}

export function QuotationConfirmation(props: QuotationConfirmationProps) {
    const {
        open,
        onOpenChange,
        customerInfo,
        services,
        discount,
        totalPrice,
        onConfirm,
        onRemoveService,
        onDiscountChange,
        quotationPublicationCost = 0,
        onPublicationCostChange,
        servicesTree,
        isView = false,
        confirmLabel,
        confirmColor,
        groupAFinancials,
        groupBFinancials,
        onGroupAFinancialsChange,
        onGroupBFinancialsChange,
        groupACount,
        groupBCount
    } = props
    // Hàm định dạng số tiền VND

    const formRef = useRef<HTMLFormElement>(null)

    const displayTree = useMemo(() => {
        if (!servicesTree || servicesTree.length === 0) return []

        const selectedIds = new Set(services.map((s) => s.id))
        const serviceMap = new Map(services.map((s) => [s.id, s]))

        // Log contractor data in services
        const servicesWithContractor = services.filter((s) => s.qdContractorName || s.qdContractorPrice)
        if (servicesWithContractor.length > 0) {
            console.log(
                '🎯 [CONFIRMATION] Services with contractor data:',
                servicesWithContractor.map((s) => ({
                    id: s.id,
                    name: s.servName,
                    qdContractorName: s.qdContractorName,
                    qdContractorPrice: s.qdContractorPrice
                }))
            )
        }

        // Trả về cây đã được lọc chỉ còn các item đã chọn (và cha của chúng)
        return filterServicesTree(servicesTree, selectedIds, serviceMap)
    }, [services, servicesTree])

    useEnterAsTab(formRef, {
        onActionShortcut: () => onOpenChange(false),
        onSubmitShortcut: onConfirm
    })

    return (
        <CustomDialog open={open} onOpenChange={onOpenChange}>
            <form ref={formRef}>
                <CustomDialogContent
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    className={`${
                        isView ? '[&>button.absolute.right-4.top-4]:hidden' : ''
                    } max-w-[1000px] h-auto max-h-[98vh] flex flex-col p-0 gap-0 overflow-hidden rounded-lg bg-white border border-gray-100 shadow-xl`}
                >
                    {/* Header: Simple & Compact */}
                    <CustomDialogHeader className='px-5 py-2 border-b bg-white flex flex-row items-center justify-between shrink-0'>
                        <div className='flex items-center gap-2'>
                            <CustomDialogTitle className='text-base font-bold text-gray-800'>
                                {isView ? 'Duyệt báo giá' : 'Xác nhận báo giá'}
                            </CustomDialogTitle>
                        </div>

                        {/* Action buttons for both view and edit modes */}
                        <div className='flex items-center justify-end gap-3 shrink-0'>
                            <ButtonsActionForm
                                titleSubmit={confirmLabel || (isView ? 'Tạo mẫu' : 'Xác nhận lưu')}
                                titleCancel='Quay lại'
                                onCancel={() => onOpenChange(false)}
                                // isSaving={services.length === 0}
                                onSubmit={onConfirm}
                                hideSubmit={!onConfirm}
                                onSubmitType={confirmColor === 'success' ? 'success' : 'primary'}
                            />

                            {/* <CustomButton mode='soft' color='error' size='sm'>
                                Quay lại
                            </CustomButton>

                            {onConfirm && (
                                <CustomButton
                                    mode='solid'
                                    color={confirmColor || 'primary'}
                                    onClick={}
                                    disabled={services.length === 0}
                                    size='sm'
                                >
                                    {confirmLabel || (isView ? 'Tạo mẫu' : 'Xác nhận lưu')}
                                </CustomButton>
                            )} */}
                        </div>
                    </CustomDialogHeader>

                    {/* Thông tin khách hàng - Cố định */}
                    <div className='overflow-y-scroll md:overflow-y-auto'>
                        <div className=' py-2  shrink-0'>
                            <div className='grid md:grid-cols-2 md:gap-6 gap-3 md:px-6 px-4 grid-cols-1'>
                                {/* Cột 1: Thông tin liên hệ - Chia làm 2 phần */}
                                <div className='space-y-2'>
                                    <div className='grid md:grid-cols-2 md:gap-4 grid-cols-1 gap-2'>
                                        {/* Phần trái */}
                                        <div className='space-y-2'>
                                            <div className='text-sm text-gray-800 font-semibold'>{`Tên khách hàng: ${
                                                customerInfo?.fullName ||
                                                customerInfo?.firstName + ' ' + customerInfo?.lastName ||
                                                '--'
                                            }`}</div>
                                            <div className='text-sm text-gray-600'>{`Người liên hệ: ${
                                                customerInfo?.contactPerson || '--'
                                            }`}</div>
                                            <div className='text-sm text-gray-600'>{`Điện thoại liên hệ: ${
                                                customerInfo?.telContact || '--'
                                            }`}</div>
                                        </div>

                                        {/* Phần phải */}
                                        <div className='space-y-2'>
                                            <div className='text-sm text-gray-600'>{`Email: ${customerInfo?.email || '--'}`}</div>
                                            <div className='text-sm text-gray-600'>{`Mã số thuế: ${
                                                customerInfo?.personalTaxCode || '--'
                                            }`}</div>
                                        </div>
                                    </div>

                                    {/* Địa chỉ - Full width */}
                                    <div className='text-sm text-gray-600'>{`Địa chỉ: ${customerInfo?.address || '--'}`}</div>
                                </div>

                                {/* Cột 2: Thông tin công ty (Billing) */}
                                <div className='space-y-2'>
                                    <div className='text-sm text-gray-800 font-semibold'>{`Tên công ty: ${
                                        customerInfo?.companyName || '--'
                                    }`}</div>
                                    <div className='text-sm text-gray-600 line-clamp-2'>{`Địa chỉ: ${
                                        customerInfo?.companyAddress || '--'
                                    }`}</div>
                                    <div className='text-sm text-gray-600'>{`Mã số thuế: ${
                                        customerInfo?.companyTaxCode || '--'
                                    }`}</div>
                                    <div className='text-sm text-gray-600'>{`Email: ${customerInfo?.companyEmail || '--'}`}</div>
                                </div>
                            </div>
                        </div>

                        {/* Group Financial Details Sections */}
                        {groupAFinancials && (
                            <GroupFinancialSection
                                financials={groupAFinancials}
                                onChange={onGroupAFinancialsChange}
                                isView={isView}
                                itemCount={groupACount}
                            />
                        )}

                        {groupBFinancials && (
                            <GroupFinancialSection
                                financials={groupBFinancials}
                                onChange={onGroupBFinancialsChange}
                                isView={isView}
                                itemCount={groupBCount}
                            />
                        )}

                        {/* Global Summary Footer */}
                        <div className='px-4 md:px-5 py-3 border-t bg-white flex flex-col gap-3 shrink-0'>
                            {/* Publication Cost Row */}
                            <div className='flex items-center justify-between gap-3 pb-2 border-b border-gray-200'>
                                <span className='text-sm font-medium text-gray-700'>Chi phí công bố:</span>
                                {isView ? (
                                    <span className='font-medium text-gray-900'>
                                        {formatVND(quotationPublicationCost)}
                                        <span className='font-bold ml-0.5'>đ</span>
                                    </span>
                                ) : (
                                    <div className='flex items-center gap-1'>
                                        <input
                                            className='w-[120px] text-right text-sm border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                            placeholder='0'
                                            value={quotationPublicationCost === 0 ? '' : formatVND(quotationPublicationCost)}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, '')
                                                onPublicationCostChange?.(val ? parseInt(val) : 0)
                                            }}
                                        />
                                        <span className='font-bold text-sm'>đ</span>
                                    </div>
                                )}
                            </div>

                            {/* Total Payment Row */}
                            <div className='flex flex-col md:flex-row md:items-center justify-between gap-3'>
                                <div className='text-sm text-gray-500 flex justify-between md:block'>
                                    {/* Removed global count */}
                                </div>

                                <div className='flex items-center justify-between md:justify-start gap-2 md:pl-6 md:border-l-2 border-gray-300'>
                                    <span className='font-semibold text-gray-700'>Tổng thanh toán:</span>
                                    <span className='font-bold text-lg md:text-xl text-green-600 md:min-w-[120px] text-right'>
                                        {(() => {
                                            // Calculate Group A: subTotal + surcharge - discount + tax
                                            const groupATotal = groupAFinancials
                                                ? groupAFinancials.subTotal +
                                                  groupAFinancials.surchargeAmount -
                                                  groupAFinancials.groupDiscount +
                                                  groupAFinancials.taxAmount
                                                : 0

                                            // Calculate Group B: subTotal + surcharge - discount + tax
                                            const groupBTotal = groupBFinancials
                                                ? groupBFinancials.subTotal +
                                                  groupBFinancials.surchargeAmount -
                                                  groupBFinancials.groupDiscount +
                                                  groupBFinancials.taxAmount
                                                : 0

                                            // Final total = Group A + Group B (Publication Cost excluded)
                                            const finalTotal = groupATotal + groupBTotal

                                            return formatVND(finalTotal)
                                        })()}
                                        <span className='text-green-600 font-bold ml-0.5'>đ</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CustomDialogContent>
            </form>
        </CustomDialog>
    )
}
