import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Info } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
// import { CustomInput } from '~/components/customs/cus-input'
// import { CustomLabel } from '~/components/customs/cus-label'
// import { CustomTextarea } from '~/components/customs/cus-textarea'
import { useTrans } from '~/hooks/use-trans'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
import { type CustomerCatalogFormType } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.schema'
// import { Input } from '~/shadcn/input'
import { SampleDetailsTable } from '../receipt-list/columns'
import { receiptApi } from '../receipt.api'
import { customerSchemaTest } from '../_components/shema'
import { queryClient } from '~/config/query-client.config'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import type { SampleReciveDetailsResType } from '../receipt.type'
import FormReceipt from '../_components/form-receipt'
import { CustomButton } from '~/components/customs/cus-button'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
// import { modalStack } from '~/hooks/modal-stack'
import SuccessPopup from '~/components/customs/success-popup'

interface ReceiptEditProps {
    open: boolean
    setOpen: (open: boolean) => void
    receiptId: number
    customerId: number
    isView?: boolean
    isApprove?: boolean
}

export default function ReceiptEdit({
    open,
    customerId,
    setOpen,
    receiptId,
    isView = false,
    isApprove = false
}: ReceiptEditProps) {
    const t = useTrans()
    const { info } = useAuthStore()
    const formRef = useRef<HTMLFormElement>(null)
    const { openConfirm } = useDialogConfirmStore()
    const [showSuccess, setShowSuccess] = useState(false)

    // Form Customer
    const form = useForm({
        resolver: zodResolver(customerSchemaTest()),
        mode: 'onChange'
    })

    const {
        // register,
        // formState: { errors },
        setValue,
        clearErrors,
        watch
    } = form

    // State
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
    const [isEditingCustomer, setIsEditingCustomer] = useState(false)
    const [validationError, setValidationError] = useState<string | null>(null)

    // Receipt Data State
    const [currentSamples, setCurrentSamples] = useState<any[]>([])
    // Use ref to avoid closure staleness in event handlers
    const saveActionRef = useRef<'save' | 'saveAndApprove' | 'approve'>('save')

    // Cleanup on close
    // Cleanup on close
    useEffect(() => {
        if (!open) {
            form.reset()
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setCurrentSamples([])
            saveActionRef.current = 'save'
            setValidationError(null)
            setShowSuccess(false)
        }
    }, [open, form])

    // First, get the basic receipt to obtain quotationId
    const { data: basicReceipt } = useQuery({
        queryKey: ['receipt-basic', receiptId],
        queryFn: () => receiptApi.getById(receiptId),
        enabled: !!receiptId
    })

    // Then fetch the complete data using quotationId
    const { data: allSample } = useQuery({
        queryKey: ['receipt-by-quotation', basicReceipt?.quotationId],
        queryFn: () => receiptApi.getReceiptByQuotationId(basicReceipt!.quotationId),
        enabled: !!basicReceipt?.quotationId
    })

    useEffect(() => {
        const loadCustomer = async () => {
            try {
                if (open && customerId) {
                    const res = await customerCatalogApi.getById(customerId)
                    if (res) {
                        handleSelectCustomer(res)
                    } else {
                    }
                }
                // Mock: search by phone from receipt
            } catch (e) {
                console.error(e)
            }
        }
        loadCustomer()
    }, [open, customerId])

    useEffect(() => {
        const source = basicReceipt || allSample
        if (!source) return

        form.setValue('srCode', source.srCode ?? '')
        form.setValue('issueDate', source.srIssueDate || (source as any).issueDate || null)
        form.setValue('receivedDate', source.srReceivedDate || (source as any).receivedDate || null)
        form.setValue('srMinistryName', source.srMinistryName ?? '')

        if (source.sampleReciveDetails && source.sampleReciveDetails.length > 0) {
            const mappedSamples = source.sampleReciveDetails.map((details: any) => ({
                ...details,
                srdProductionPlace: details.srdProductionPlace || source.srProductionPlace || details.srProductionPlace || '',
                srdRegulationCompare:
                    details.srdRegulationCompare || source.srRegulationCompare || details.srRegulationCompare || ''
            }))
            setCurrentSamples(mappedSamples)
        }
    }, [basicReceipt, allSample])

    console.log('currentSamples', currentSamples)

    // Customer Handlers (Copy logic from QuotationAdd)

    const handleSelectCustomer = (customer: any) => {
        setSelectedCustomer(customer)
        setIsEditingCustomer(false)
        clearErrors()

        const fullName = [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim()

        setValue('telContact', customer.telContact || '')
        setValue('fullName', fullName)
        setValue('contactPerson', customer.contactPerson || '')
        setValue('address', customer.address || '')
        setValue('taxCode', customer.taxCode || '')
        setValue('email', customer.email || '')
        setValue('companyName', customer.companyName || '')
        setValue('companyTaxCode', customer.companyTaxCode || '')
        setValue('companyEmail', customer.companyEmail || '')
        setValue('companyAddress', customer.companyAddress || '')
    }

    const updateCustomerMutation = useMutation({
        mutationFn: (data: any) => customerCatalogApi.update(selectedCustomer.id, data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật thông tin thành công' })
            setIsEditingCustomer(false)
        }
    })

    const updateReceiptMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => receiptApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
        }
    })

    const approveReceiptMutation = useMutation({
        mutationFn: (id: number) => receiptApi.approvedSampleReceipt(id),
        onSuccess: () => {
            // toastSuccess({ keyLang: 'Duyệt phiếu nhận mẫu thành công' })
            queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })

            // reset notification
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
            setShowSuccess(true)
        }
    })

    const onSubmit: SubmitHandler<CustomerCatalogFormType> = async (data) => {
        const isApproval = saveActionRef.current === 'saveAndApprove' || saveActionRef.current === 'approve' || isApprove

        // Clear previous error
        setValidationError(null)

        if (isApproval) {
            // Mở ra hết không bắt buộc
            // Check main form fields (srCode, receivedDate, issueDate)
            // if (!data.srCode || !data.receivedDate || !data.issueDate) {
            //     setValidationError('Vui lòng nhập đầy đủ thông tin phiếu nhận mẫu (Mã, Ngày nhận, Ngày trả)')
            //     document.querySelector('.custom-dialog-content')?.scrollTo({ top: 0, behavior: 'smooth' })
            //     return
            // }
            // Check sample details in table
            // const hasEmptySampleFields = currentSamples.some(
            //     (item) => !item.srdCode || !item.srdName || !item.srdParams || !item.srdState || !item.srdAmount
            // )
            // if (hasEmptySampleFields) {
            //     setValidationError('Vui lòng nhập đầy đủ thông tin chi tiết mẫu trong bảng')
            //     document.querySelector('.custom-dialog-content')?.scrollTo({ top: 0, behavior: 'smooth' })
            //     return
            // }
        }

        const trimmed = (data.fullName ?? '').trim().replace(/\s+/g, ' ')
        const parts = trimmed.split(' ')
        const payload = {
            ...data,
            companyImageBase64: data.companyImageBase64,
            firstName: parts[0],
            lastName: parts.slice(1).join(' ') ?? '',
            userId: info?.id,
            gender: data.gender === 1
        }

        if (isEditingCustomer && selectedCustomer) {
            updateCustomerMutation.mutate(payload)
        } else if (!selectedCustomer) {
            // Logic save new customer if needed specifically
        }

        console.log('Customer processed', payload)

        const listReq = currentSamples?.map((item) => {
            return {
                id: item.id,
                srdEmplId: info.employeeId,
                srdCode: item.srdCode ?? '',
                srdName: item.srdName ?? '',
                srdParams: item?.srdParams ?? '',
                srdState: item?.srdState ?? '',
                srdAmount: item?.srdAmount ?? '',
                srdNote: item?.srdNote ?? '',
                srdProductionPlace: allSample?.receiptFileId === 6 ? '' : item?.srdProductionPlace || '',
                srdRegulationCompare: allSample?.receiptFileId === 5 ? '' : item?.srdRegulationCompare || '',
                srProductionPlace: allSample?.receiptFileId === 6 ? '' : item?.srdProductionPlace || '',
                srRegulationCompare: allSample?.receiptFileId === 5 ? '' : item?.srdRegulationCompare || '',
                servicesId: item?.servicesId
            }
        })

        // const newStatus = isApproval ? 4 : allSample?.serviceQuotation?.isActived || 3 => sai
        // status của receipt
        // GET ACTIVED CỦA RECEIPT KHÔNG PHẢI CỦA
        const newStatus = isApproval ? 1 : allSample?.isActived || 0

        const dataReceipt = {
            quotationId: allSample?.quotationId,
            srCode: data.srCode ?? '',
            srReceivedDate: data.receivedDate,
            srIssueDate: data.issueDate,
            srEmplId: info.employeeId,
            srMinistryName: (form.getValues('srMinistryName') as string)?.trim() || undefined,
            srProductionPlace: listReq?.[0]?.srdProductionPlace,
            srRegulationCompare: listReq?.[0]?.srdRegulationCompare,
            isActived: newStatus,
            sampleReciveDetailRequests: listReq
        }

        try {
            await updateReceiptMutation.mutateAsync({
                data: dataReceipt,
                id: receiptId
            })

            if (!isApproval) {
                toastSuccess({ keyLang: 'Cập nhật phiếu nhận mẫu thành công' })
            }

            if (isApproval) {
                await approveReceiptMutation.mutateAsync(receiptId)
            } else {
                setOpen(false)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleUpdateStatus = async () => {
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

        const isApproveAction = saveActionRef.current === 'approve' || saveActionRef.current === 'saveAndApprove' || isApprove

        openConfirm({
            title: isApproveAction ? t('Duyệt phiếu nhận mẫu') : t('Xác nhận thay đổi'),
            actionText: t('Xác nhận'),
            cancelText: t('Hủy'),
            description: (
                <div>
                    <p>
                        Bạn có chắc chắn muốn{' '}
                        <strong className='text-destructive'>{isApproveAction ? 'duyệt' : 'cập nhật'}</strong> phiếu nhận mẫu
                        này?. Sau khi
                        {isApproveAction ? ' duyệt' : ' lưu'} sẽ không thể thay đổi.
                    </p>
                </div>
            ),

            onConfirm: () => {
                console.log('Confirmed action:', isApproveAction ? 'Approve' : 'Update')
                form.handleSubmit(onSubmit)()
            }
        })
    }

    const receivedDate = watch('receivedDate')
    const issueDate = watch('issueDate')

    useEffect(() => {
        if (receivedDate && issueDate) {
            form.trigger('receivedDate')
        }
    }, [issueDate])

    useEnterAsTab(formRef, {
        onActionShortcut: () => setOpen(false),
        onSubmitShortcut: form.handleSubmit(handleUpdateStatus),
        additionalShortcuts: [
            {
                key: 'F8',
                action: () => {
                    if (isView || isApprove) return
                    if (allSample?.isActived === 0) {
                        saveActionRef.current = 'saveAndApprove'
                        form.handleSubmit(handleUpdateStatus)
                    }
                }
            }
        ]
    })

    const handleUpdateField = useCallback((id: number, field: keyof SampleReciveDetailsResType, value: any) => {
        setCurrentSamples((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
    }, [])

    if (showSuccess) {
        return (
            <SuccessPopup
                open={true}
                onClose={() => {
                    setShowSuccess(false)
                    setOpen(false)
                }}
                title='Duyệt phiếu nhận mẫu thành công'
                description='Phiếu nhận mẫu đã được chuyển tới giai đoạn tiếp theo.'
            />
        )
    }

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent
                className='h-[96vh] gap-0 rounded flex flex-col p-0 [&>button.absolute.right-4.top-4]:hidden'
                style={{ width: '90vw' }}
            >
                <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                    <CustomDialogTitle>
                        {allSample?.isActived === 2 ? (
                            <div>
                                Chi tiết phiếu nhận mẫu
                                <span className='text-red-500 ml-2'>(Phiếu đã hủy)</span>
                            </div>
                        ) : (
                            t('Xử lý phiếu nhận mẫu')
                        )}
                    </CustomDialogTitle>

                    {/* Progress Steps */}
                    {/* <div className='flex items-center gap-2 mx-auto'>
                        {['Báo giá', 'Nhận mẫu khách hàng', 'Chuyển mẫu phòng thí nghiệm', 'Trả kêt quả'].map((step, index) => {
                            const currentStep = 1 // 'Nhận mẫu khách hàng' là bước 2 (index 1)
                            const isDone = index < currentStep
                            const isActive = index === currentStep

                            return (
                                <div key={index} className='flex items-center gap-2'>
                                    <div
                                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 ring-1 ring-blue-500 ring-offset-1'
                                                : isDone
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                                : 'text-gray-400'
                                        }`}
                                    >
                                        <span
                                            className={`flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                                                isActive
                                                    ? 'bg-blue-600 text-white'
                                                    : isDone
                                                    ? 'bg-green-600 text-white'
                                                    : 'bg-gray-200 text-gray-400'
                                            }`}
                                        >
                                            {isDone ? <Check className='w-3 h-3' /> : index + 1}
                                        </span>
                                        {step}
                                    </div>
                                    {index < 3 && (
                                        <ArrowBigRight
                                            className={`w-4 h-4 ${isDone || isActive ? 'text-blue-500' : 'text-gray-400'}`}
                                        />
                                    )}
                                </div>
                            )
                        })}
                    </div> */}

                    {!isView && (allSample?.isActived !== 2 || info?.empCode === 'erp.nimda') && (
                        <ButtonsActionForm
                            onCancel={() => setOpen(false)}
                            isSaving={updateCustomerMutation.isPending}
                            saveFormId='receipt-edit-form'
                            titleSubmit={isApprove ? 'Duyệt mẫu' : undefined}
                            onSubmitType={isApprove ? 'success' : 'primary'}
                            buttons={
                                !isApprove && allSample?.isActived === 0
                                    ? [
                                          {
                                              label: 'Lưu và duyệt',
                                              type: 'button',
                                              color: 'success',
                                              shortcut: 'F8',
                                              onClick: async () => {
                                                  saveActionRef.current = 'saveAndApprove'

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

                                                  openConfirm({
                                                      title: t('Xác nhận thay đổi'),
                                                      actionText: t('Xác nhận'),
                                                      cancelText: t('Hủy'),
                                                      description: (
                                                          <div>
                                                              <p>
                                                                  Bạn có chắc chắn muốn{' '}
                                                                  <strong className='text-destructive'>cập nhật</strong> phiếu
                                                                  nhận mẫu này?.
                                                              </p>
                                                          </div>
                                                      ),
                                                      onConfirm: () => {
                                                          console.log('Confirmed SaveAndApprove')
                                                          form.handleSubmit(onSubmit)()
                                                      }
                                                  })
                                              }
                                          }
                                      ]
                                    : []
                            }
                            onSubmit={() => (saveActionRef.current = isApprove ? 'approve' : 'save')}
                        />
                    )}
                    {(isView || (allSample?.isActived === 2 && info?.empCode !== 'erp.nimda')) && (
                        <CustomButton type='button' color={'error'} onClick={() => setOpen(false)} mode='soft' size='sm'>
                            Đóng
                        </CustomButton>
                    )}
                </CustomDialogHeader>

                <div className='flex-1 overflow-scroll bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                    <FormProvider {...form}>
                        <form
                            className='rounded h-full flex flex-col gap-3'
                            id='receipt-edit-form'
                            onSubmit={form.handleSubmit(handleUpdateStatus)}
                            ref={formRef}
                        >
                            {validationError && (
                                <div className='mx-4 mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-600 flex items-start gap-3'>
                                    <Info className='w-5 h-5 shrink-0 mt-0.5' />
                                    <div className='flex-1'>
                                        <h4 className='font-semibold text-sm'>Thông báo</h4>
                                        <p className='text-sm'>{validationError}</p>
                                    </div>
                                </div>
                            )}

                            <div className='bg-white dark:bg-[#18181B] border-b border-gray-200 dark:border-gray-800 flex-1 flex flex-col pb-20'>
                                <SampleDetailsTable
                                    onUpdateField={handleUpdateField}
                                    isEdit
                                    samples={currentSamples}
                                    onClose={() => {}} // No close here
                                    isView={isView}
                                    hideActions={true}
                                    form={<FormReceipt isView={isView} />}
                                    hideProductionPlace={
                                        Number(
                                            allSample?.receiptFileId || (allSample?.serviceQuotation as any)?.receiptFileId
                                        ) === 6
                                    }
                                    hideRegulationCompare={
                                        Number(
                                            allSample?.receiptFileId || (allSample?.serviceQuotation as any)?.receiptFileId
                                        ) === 5
                                    }
                                />
                            </div>
                        </form>
                    </FormProvider>
                </div>
            </CustomDialogContent>
        </CustomDialog>
    )
}
