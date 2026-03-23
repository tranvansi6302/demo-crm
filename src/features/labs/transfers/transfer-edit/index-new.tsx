import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowBigRight, Check, Info } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { useTrans } from '~/hooks/use-trans'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
// import { Input } from '~/shadcn/input'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { formatDate } from '~/utils/format'
import { TransferDetailsTable, type TransferDetailType } from '../transfer-list/columns'
import { transferApi } from '../transfer.api'

import SuccessPopup from '~/components/customs/success-popup'

interface TransferEditProps {
    open: boolean
    setOpen: (open: boolean) => void
    id: number | null
    mode?: 'create' | 'edit'
    isView?: boolean
    isApprove?: boolean
}

export default function TransferEditNew({
    open,
    setOpen,
    id,
    mode = 'create',
    isView = false,
    isApprove = false
}: TransferEditProps) {
    const t = useTrans()
    const { info } = useAuthStore()
    const queryClient = useQueryClient()
    const formRef = useRef<HTMLFormElement>(null)
    const [showSuccess, setShowSuccess] = useState(false)

    // Form Customer
    // const transferSchema = customerSchema().extend({
    //     documentNo: z.string().min(1, t('Vui lòng nhập số tài liệu')),
    //     version: z.string().optional(),
    //     effectiveDate: z.union([z.string(), z.date(), z.null()]).optional()
    // })

    const form = useForm({
        mode: 'onChange'
    })

    const {
        register,
        formState: { errors },
        setValue,
        getValues,
        clearErrors,
        watch,
        handleSubmit,
        control
    } = form

    // State
    const [customers, setCustomers] = useState<any[]>([])
    const [showCustomerResults, setShowCustomerResults] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
    const [isEditingCustomer, setIsEditingCustomer] = useState(false)
    const [showCustomerInfo, setShowCustomerInfo] = useState(false)
    const [validationError, setValidationError] = useState<string | null>(null)
    const saveActionRef = useRef<'save' | 'saveAndApprove' | 'approve'>('save')
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const { openConfirm } = useDialogConfirmStore()

    // Transfer Data State
    const [currentDetails, setCurrentDetails] = useState<TransferDetailType[]>([])

    // Cleanup on close
    useEffect(() => {
        if (!open) {
            form.reset()
            setCustomers([])
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setCurrentDetails([])
            setShowCustomerInfo(false)
            setValidationError(null)
            saveActionRef.current = 'save'
            setShowSuccess(false)
        }
    }, [open, form])

    // Get departmentId from user info, only pass if user is not admin
    const departmentId = info?.empCode === 'erp.nimda' ? undefined : info?.employeeCompanyDepartment?.[0]?.departmentId

    // Query Data (Receipt) - for Creation
    const { data: receiptData } = useQuery({
        queryKey: ['receipt-detail', id, departmentId],
        queryFn: () => transferApi.getTransferByQuotationId(id!, departmentId),
        enabled: open && mode === 'create' && !!id
    })

    // Query Data (Transfer) - for Editing
    // Now uses GET /v1/crm/SampleTransfer/TransferByQuotationId/{quotationId} directly
    // The 'id' prop passed in 'edit' mode is now the quotationId
    const { data: transferData } = useQuery({
        queryKey: ['transfer-by-quotation', id, departmentId],
        queryFn: () => {
            return transferApi.getTransferByQuotationId(id!, departmentId)
        },
        enabled: open && mode === 'edit' && !!id
    })

    console.log('transferData', transferData)

    // Fetch transfer data & customer when open
    useEffect(() => {
        // Helper function to subtract 1 day from timestamp and format
        const formatReturnDate = (timestamp: number | null) => {
            if (!timestamp) return ''
            const date = new Date(timestamp * 1000)
            date.setDate(date.getDate() - 1) // Subtract 1 day
            return formatDate(Math.floor(date.getTime() / 1000))
        }

        if (open) {
            if (mode === 'create' && receiptData) {
                // Map details from Receipt
                const details: TransferDetailType[] = (receiptData.sampleTransferDetails || []).map((item, index) => ({
                    stt: index + 1,
                    id: item.id || 0,
                    receivedDate: item.srReceivedDate ? formatDate(item.srReceivedDate) : '',
                    returnDate: formatReturnDate(item.srIssueDate),
                    sampleCode: item.srdCode || '',
                    sampleName: item.srdName || '',
                    analysisIndicator: item.stdParams || '',
                    sampleReturnDetails: (item.sampleReturnDetails || []).map((d: any) => ({
                        ...d,
                        // isActived từ API → isSelected dùng để hiển thị checkbox
                        isSelected: d.isActived !== undefined ? d.isActived : 1
                    })),
                    analysisMethod: item.stdTestMethod || '',
                    sampleStatus: item.stdState || '',
                    sampleQuantity: String(item.sampleQuantity ?? ''),
                    labFeedback: item.labFeedback || '',
                    storageCondition: item.storageCondition || '',
                    sampleDetailId: item.sampleDetailId,

                    servicesId: item.servicesId,
                    departmentId: item.departmentId || undefined
                }))
                setCurrentDetails(details)

                // Populate Customer Data
                if (receiptData.customerCatalog) {
                    handleSelectCustomer(receiptData.customerCatalog)
                }
            } else if (mode === 'edit' && transferData) {
                // Map details from Transfer
                const details: TransferDetailType[] = (transferData.sampleTransferDetails || []).map((item, index) => ({
                    stt: index + 1,
                    id: item.id,
                    receivedDate: item.srReceivedDate ? formatDate(item.srReceivedDate) : '',
                    returnDate: formatReturnDate(item.srIssueDate),
                    sampleCode: item.srdCode || '',
                    sampleName: item.srdName || '',
                    sampleReturnDetails: (item.sampleReturnDetails || []).map((d: any) => ({
                        ...d,
                        // isActived từ API → isSelected dùng để hiển thị checkbox
                        isSelected: d.isActived !== undefined ? d.isActived : 1
                    })),
                    analysisIndicator:
                        item.sampleReturnDetails && item.sampleReturnDetails.length > 0
                            ? item.sampleReturnDetails.map((d) => `- ${d.serviceName}`).join('<br />')
                            : item.stdParams || '',
                    analysisMethod: item?.stdTestMethod || '',
                    sampleStatus: item.stdState || '',
                    sampleQuantity: String(item.sampleQuantity ?? ''),
                    labFeedback: item.labFeedback || '',
                    storageCondition: item.storageCondition || '',
                    sampleDetailId: item.sampleDetailId,
                    servicesId: item.servicesId,
                    departmentId: item.departmentId || undefined
                }))
                setCurrentDetails(details)

                // Populate Customer Data
                if (transferData.customerCatalog) {
                    handleSelectCustomer(transferData.customerCatalog)
                }

                // Populate Form Fields
                // setValue('documentNo', transferData.stdocumentNo || '')
                // setValue('version', transferData.stVersion || '')
                // if (transferData.stEffectiveDate) setValue('effectiveDate', transferData.stEffectiveDate)
            }
        }
    }, [open, mode, receiptData, transferData])

    // Update Handler
    const handleUpdateField = useCallback((index: number, field: keyof TransferDetailType, value: any) => {
        setCurrentDetails((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
    }, [])

    // Customer Handlers
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setValue('telContact', value)

        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)

        if (!value) {
            setCustomers([])
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            return
        }

        if (selectedCustomer || getValues('fullName')) {
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setValue('fullName', '')
        }

        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const res = await customerCatalogApi.getAll({
                    pageNumber: 1,
                    pageSize: 20,
                    search: value,
                    isActived: 1
                })
                if (res && res.items) {
                    setCustomers(res.items)
                    setShowCustomerResults(true)
                }
            } catch (error) {
                console.error(error)
            }
        }, 500)
    }

    const handleSelectCustomer = (customer: any) => {
        setSelectedCustomer(customer)
        setIsEditingCustomer(false)
        clearErrors()

        const fullName = [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim()

        setValue('telContact', customer.telContact || '')
        setValue('fullName', fullName || customer.companyName || '')
        setValue('contactPerson', customer.contactPerson || '')
        setValue('address', customer.address || '')
        setValue('personalTaxCode' as any, customer.taxCode || '')
        setValue('email', customer.email || '')
        setValue('companyName', customer.companyName || '')
        setValue('companyTaxCode', customer.companyTaxCode || '')
        setValue('companyEmail', customer.companyEmail || '')
        setValue('companyAddress', customer.companyAddress || '')

        setShowCustomerResults(false)
    }

    const updateCustomerMutation = useMutation({
        mutationFn: (data: any) => customerCatalogApi.update(selectedCustomer?.id, data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật thông tin thành công' })
            setIsEditingCustomer(false)
        }
    })

    const handleUpdateCustomer = () => {
        handleSubmit(onSubmit)()
    }

    const updateTransferMutation = useMutation({
        mutationFn: (data: any) =>
            transferApi.update(mode === 'create' ? (receiptData?.id as number) : (transferData?.id as number), data)
    })

    const approveTransferMutation = useMutation({
        mutationFn: (id: number) => transferApi.approvedSampleTransfer(id),
        onSuccess: () => {
            // toastSuccess({ keyLang: 'Duyệt phiếu chuyển mẫu thành công' })
            queryClient.invalidateQueries({ queryKey: ['receipt-waiting-transfer'] })
            queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
            setShowSuccess(true)
        }
    })

    const onSubmit = async (data: any) => {
        const isApproval = saveActionRef.current === 'saveAndApprove' || saveActionRef.current === 'approve' || isApprove

        // Clear previous error
        setValidationError(null)

        // Tạm thời bỏ qua hết không băt buộc nhập hết khi duyệt
        if (isApproval) {
            // Check details for dates and departmentId
            // const invalidDetails = currentDetails.some(
            //     (d) => !d.receivedDate || !d.returnDate || !d.sampleStatus || !d.departmentId
            // )
            // if (invalidDetails) {
            //     setValidationError('Vui lòng nhập đầy đủ thông tin trong bảng chi tiết.')
            //     document.querySelector('.custom-dialog-content')?.scrollTo({ top: 0, behavior: 'smooth' })
            //     return
            // }
        }

        // 1. Update Customer if needed
        // const trimmed = data.fullName.trim().replace(/\s+/g, ' ')
        // const parts = trimmed.split(' ')
        // const customerPayload = {
        //     ...data,
        //     companyImageBase64: data.companyImageBase64,
        //     firstName: parts[0],
        //     lastName: parts.slice(1).join(' ') ?? '',
        //     userId: info?.id,
        //     gender: data.gender === 1
        // }

        // if (isEditingCustomer && selectedCustomer) {
        //     updateCustomerMutation.mutate(customerPayload)
        // }

        // 2. Prepare Transfer Payload
        const parseDateToTimestamp = (dateStr: string) => {
            if (!dateStr || dateStr.length < 10) return 0
            const [day, month, year] = dateStr.split('/')
            return new Date(`${year}-${month}-${day}`).getTime() / 1000
        }

        // Helper to add 1 day back to return date when sending to API
        const parseReturnDateToTimestamp = (dateStr: string) => {
            if (!dateStr || dateStr.length < 10) return 0
            const [day, month, year] = dateStr.split('/')
            const date = new Date(`${year}-${month}-${day}`)
            date.setDate(date.getDate() + 1) // Add 1 day back
            return date.getTime() / 1000
        }

        const commonPayload = {
            stEmplId: info?.id || 0,
            stVersion: data.version || 'v2',
            stdocumentNo: data.documentNo || '01',
            stEffectiveDate:
                data.effectiveDate instanceof Date ? Math.floor(data.effectiveDate.getTime() / 1000) : data.effectiveDate,
            stCreatedAt: Math.floor(Date.now() / 1000),

            // do api duyệt update lên 1
            isActived: data.isActived,

            sampleTransferDetailRequests: currentDetails.map((detail) => ({
                id: detail.id || 0,
                sampleDetailId: detail.sampleDetailId || 0,
                servicesId: detail.servicesId || 0,
                srdCode: detail.sampleCode,
                srdName: detail.sampleName,
                stdTestMethod: detail?.analysisMethod ?? '',
                srReceivedDate: parseDateToTimestamp(detail.receivedDate),
                srIssueDate: parseReturnDateToTimestamp(detail.returnDate),
                stdParams: detail.analysisIndicator,
                stdState: detail.sampleStatus,
                sampleQuantity: detail.sampleQuantity,
                storageCondition: detail.storageCondition,
                labFeedback: detail.labFeedback,
                // departmentId: detail.departmentId
                departmentId:
                    detail.sampleReturnDetails && detail.sampleReturnDetails.length > 0
                        ? detail.sampleReturnDetails[0].departmentId
                        : detail.departmentId,
                sampleReturnDetails: detail?.sampleReturnDetails?.map(({ generalDepartment, isSelected, ...rest }: any) => ({
                        ...rest,
                        isActived: isSelected !== undefined ? isSelected : 1
                    }))
            }))
        }

        try {
            console.log('commonPayload', commonPayload)
            await updateTransferMutation.mutateAsync(commonPayload, {
                onSuccess() {
                    queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
                }
            })

            if (isApproval) {
                const idToApprove = mode === 'create' ? (receiptData?.id as number) : (transferData?.id as number)

                // Approve Transfer
                if (mode === 'edit' || mode === 'create') {
                    await approveTransferMutation.mutateAsync(idToApprove)
                }
            } else {
                toastSuccess({ keyLang: 'Cập nhật phiếu chuyển mẫu thành công' })
                queryClient.invalidateQueries({ queryKey: ['receipt-waiting-transfer'] })
                queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
                setOpen(false)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleClose = () => {
        openConfirm({
            title: 'Thông báo',
            description: (
                <div>
                    Phiếu chuyển mẫu đã được tạo. Nếu bạn hủy thao tác lưu, mọi thông tin vừa nhập sẽ không được ghi nhận; bạn vẫn
                    có thể cập nhật lại sau trong danh sách.
                </div>
            ),
            actionText: 'Xác nhận',
            cancelText: 'Hủy',
            onConfirm: () => {
                setOpen(false)
                queryClient.invalidateQueries({ queryKey: ['receipt-waiting-transfer'] })
                queryClient.invalidateQueries({ queryKey: ['sample-transfer-list'] })
            }
        })
    }

    const handleConfirm = async () => {
        if (mode === 'edit' || isApprove) {
            const isApproveAction = saveActionRef.current === 'approve' || saveActionRef.current === 'saveAndApprove' || isApprove
            openConfirm({
                title: isApproveAction ? t('Duyệt phiếu chuyển mẫu') : t('Xác nhận thay đổi'),
                actionText: t('Xác nhận'),
                cancelText: t('Hủy'),
                description: (
                    <div>
                        <p>
                            Bạn có chắc chắn muốn{' '}
                            <strong className='text-destructive'>{isApproveAction ? 'duyệt' : 'cập nhật'}</strong> phiếu nhận
                            chuyển mẫu này?. {isApproveAction && 'Sau khi duyệt sẽ được chuyển tới giai đoạn tiếp theo.'}
                        </p>
                    </div>
                ),

                onConfirm: () => {
                    handleSubmit(onSubmit)()
                }
            })
        } else {
            handleSubmit(onSubmit)()
        }
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => {
            if (mode === 'edit') {
                setOpen(false)
            } else {
                handleClose()
            }
        },
        onSubmitShortcut: handleSubmit(handleConfirm),
        additionalShortcuts: [
            {
                key: 'F8',
                action: () => {
                    if (isView || isApprove) return
                    if (mode === 'edit' && (transferData?.serviceQuotation?.isActived === 5 || transferData?.isActived === 5)) {
                        saveActionRef.current = 'approve'
                        handleSubmit(handleConfirm)()
                    }
                }
            },
            {
                key: 'F9',
                action: async () => {
                    if (isView || isApprove) return
                    if (mode === 'edit' && (transferData?.serviceQuotation?.isActived === 5 || transferData?.isActived === 5)) {
                        saveActionRef.current = 'save'
                        const isValid = await form.trigger()
                        if (!isValid) {
                            const firstErrorField = Object.keys(form.formState.errors)[0]
                            if (firstErrorField) {
                                document.querySelector(`[name="${firstErrorField}"]`)?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center'
                                })
                            }
                            return
                        }
                        handleSubmit(onSubmit)()
                    }
                }
            }
        ]
    })

    const buttons = useMemo(() => {
        if (isApprove || mode !== 'edit') return []

        // Status 0: Everyone can Save & Approve
        if (transferData?.isActived == 0) {
            return [
                {
                    label: t('Lưu và duyệt'),
                    type: 'button',
                    color: 'success',
                    shortcut: 'F8',
                    onClick: () => {
                        saveActionRef.current = 'approve'
                        handleConfirm()
                    }
                },
                {
                    label: t('Lưu'),
                    type: 'button',
                    color: 'primary',
                    shortcut: 'F9',
                    onClick: async () => {
                        saveActionRef.current = 'save'
                        const isValid = await form.trigger()
                        if (!isValid) {
                            const firstErrorField = Object.keys(form.formState.errors)[0]
                            if (firstErrorField) {
                                document.querySelector(`[name="${firstErrorField}"]`)?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center'
                                })
                            }
                            return
                        }
                        handleSubmit(onSubmit)()
                    }
                }
            ]
        }

        // Status 1: Only Admin can Save
        if (transferData?.isActived == 1 && info?.empCode === 'erp.nimda') {
            return [
                {
                    label: t('Lưu'),
                    type: 'button',
                    color: 'primary',
                    shortcut: 'F9',
                    onClick: async () => {
                        saveActionRef.current = 'save'
                        const isValid = await form.trigger()
                        if (!isValid) {
                            const firstErrorField = Object.keys(form.formState.errors)[0]
                            if (firstErrorField) {
                                document.querySelector(`[name="${firstErrorField}"]`)?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center'
                                })
                            }
                            return
                        }
                        handleSubmit(onSubmit)()
                    }
                }
            ]
        }

        return []
    }, [isApprove, mode, transferData?.isActived, info?.empCode, t, handleConfirm, form, handleSubmit, onSubmit, saveActionRef])

    if (showSuccess) {
        return (
            <SuccessPopup
                open={true}
                onClose={() => {
                    setShowSuccess(false)
                    setOpen(false)
                }}
                title='Duyệt phiếu chuyển mẫu thành công'
                description='Phiếu chuyển mẫu đã được chuyển tới giai đoạn tiếp theo.'
            />
        )
    }

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent
                className={`h-[96vh] gap-0 rounded flex flex-col p-0  [&>button.absolute.right-4.top-4]:hidden`}
                style={{ width: '98vw' }}
            >
                <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                    <CustomDialogTitle>
                        {isView ? (
                            t('Chi tiết phiếu chuyển mẫu')
                        ) : isApprove ? (
                            t('Duyệt phiếu chuyển mẫu')
                        ) : (
                            <>{mode === 'create' ? t('Tạo phiếu chuyển mẫu') : t('Chỉnh sửa phiếu chuyển mẫu')}</>
                        )}
                    </CustomDialogTitle>

                    {!isView && (
                        <>
                            <ButtonsActionForm
                                onCancel={() => {
                                    if (mode === 'edit' || isApprove) {
                                        setOpen(false)
                                    } else {
                                        handleClose()
                                    }
                                }}
                                isSaving={
                                    updateCustomerMutation.isPending ||
                                    updateTransferMutation.isPending ||
                                    approveTransferMutation.isPending
                                }
                                saveFormId='transfer-edit-form'
                                titleSubmit={isApprove ? 'Duyệt' : undefined}
                                onSubmitType={isApprove ? 'success' : 'primary'}
                                buttons={buttons as any}
                                onSubmit={() => {
                                    saveActionRef.current = isApprove ? 'approve' : 'save'
                                }}
                                hideSubmit={!isApprove && mode === 'edit'}
                            />
                        </>
                    )}

                    {isView && (
                        <CustomButton type='button' color={'error'} onClick={() => setOpen(false)} mode='soft' size='sm'>
                            Đóng
                        </CustomButton>
                    )}
                </CustomDialogHeader>

                <div className='flex-1 overflow-hidden bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                    <FormProvider {...form}>
                        <form
                            className=' h-full flex flex-col'
                            id='transfer-edit-form'
                            onSubmit={handleSubmit(handleConfirm)}
                            ref={formRef}
                        >
                            {validationError && (
                                <div className='mx-0 p-3 bg-red-50 border border-red-200 rounded text-red-600 flex items-start gap-3'>
                                    <Info className='w-5 h-5 shrink-0 mt-0.5' />
                                    <div className='flex-1'>
                                        <h4 className='font-semibold text-sm'>Thông báo</h4>
                                        <p className='text-sm'>{validationError}</p>
                                    </div>
                                </div>
                            )}

                            {/* Bottom Section: Table */}
                            <div className='bg-white dark:bg-[#18181B] border-b border-gray-200 dark:border-gray-800 flex-1 flex flex-col pb-20'>
                                {/* <div className='bg-white dark:bg-[#18181B] px-4 py-3   border-b border-gray-200 dark:border-gray-800 flex gap-3 justify-between'>
                                    <h2 className='leading-8 font-semibold text-gray-700 dark:text-gray-300 w-[200px]'>
                                        Thông tin lưu trữ:
                                    </h2>
                                    <div className=' grid grid-cols-1 md:grid-cols-3 gap-4 flex-1'>
                                        <div className='flex gap-2 items-start'>
                                            <CustomLabel required className='whitespace-nowrap min-w-20'>
                                                Số tài liệu
                                            </CustomLabel>
                                            {isView ? (
                                                <div className='flex-1 text-gray-700'>{watch('documentNo') || '--'}</div>
                                            ) : (
                                                <CustomInput
                                                    placeholder='Nhập số tài liệu...'
                                                    className='h-8'
                                                    name='documentNo'
                                                    register={register}
                                                    disabled={isView}
                                                    errors={errors}
                                                />
                                            )}
                                        </div>
                                        <div className='flex gap-2 items-start'>
                                            <CustomLabel required className='whitespace-nowrap min-w-[90px]'>
                                                Lần ban hành
                                            </CustomLabel>
                                            {isView ? (
                                                <div className='flex-1 text-gray-700'>{watch('version') || '--'}</div>
                                            ) : (
                                                <CustomInput
                                                    placeholder='Nhập lần ban hành...'
                                                    className='h-8'
                                                    name='version'
                                                    register={register}
                                                    disabled={isView}
                                                    errors={errors}
                                                />
                                            )}
                                        </div>
                                        <div className='flex gap-2 items-start'>
                                            <CustomLabel required className='whitespace-nowrap min-w-[90px]'>
                                                Ngày hiệu lực
                                            </CustomLabel>
                                            {isView ? (
                                                <div className='flex-1 text-gray-700'>
                                                    {watch('effectiveDate') ? formatDate(Number(watch('effectiveDate'))) : '--'}
                                                </div>
                                            ) : (
                                                <DatepickerInput
                                                    control={control}
                                                    name='effectiveDate'
                                                    placeholder='dd/mm/yyyy'
                                                    errors={errors}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div> */}
                                <div className='p-0'>
                                    <TransferDetailsTable
                                        details={currentDetails}
                                        isEdit={!isView}
                                        onUpdateField={handleUpdateField}
                                    />
                                </div>
                            </div>
                        </form>
                    </FormProvider>
                </div>
            </CustomDialogContent>
        </CustomDialog>
    )
}
