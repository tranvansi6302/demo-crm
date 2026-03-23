import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ArrowBigRight, Building, Check, CheckCircle, ChevronDown, ChevronUp, Info, PlusCircle, UserIcon } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { useTrans } from '~/hooks/use-trans'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
import { type CustomerCatalogFormType } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.schema'
import { Input } from '~/shadcn/input'
import { SampleDetailsTable } from '../receipt-list/columns'
import { receiptApi } from '../receipt.api'
import { customerSchemaTest } from '../_components/shema'
import { queryClient } from '~/config/query-client.config'
import FormReceipt from '../_components/form-receipt'
import type { SampleReciveDetailsResType } from '../receipt.type'

import { CustomButton } from '~/components/customs/cus-button'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'

interface ReceiptEditProps {
    open: boolean
    setOpen: (open: boolean) => void
    quotationId: number
    customerId: number
}

export default function ReceiptAddNew({ open, customerId, setOpen, quotationId }: ReceiptEditProps) {
    const t = useTrans()
    const { info } = useAuthStore()
    const formRef = useRef<HTMLFormElement>(null)
    const { openConfirm } = useDialogConfirmStore()

    // Form Customer
    const form = useForm({
        resolver: zodResolver(customerSchemaTest()),
        mode: 'onChange'
    })

    const {
        register,
        formState: { errors },
        setValue,
        getValues,
        trigger,
        clearErrors,
        watch
    } = form

    // State
    const [showCustomerResults, setShowCustomerResults] = useState(false)
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
    const [isEditingCustomer, setIsEditingCustomer] = useState(false)
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [showCustomerInfo, setShowCustomerInfo] = useState(false)

    // Receipt Data State
    const [currentSamples, setCurrentSamples] = useState<any[]>([])

    // Cleanup on close
    useEffect(() => {
        if (!open) {
            form.reset()
            // setCustomers([])
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setCurrentSamples([])
        }
    }, [open, form])

    // CALL API GET DETAIL OR CREATE NEW RECEIPT
    const { data: allQuotationByReceipt } = useQuery({
        queryKey: ['all-quotation-by-receipt', quotationId],
        queryFn: () => receiptApi.getReceiptByQuotationId(quotationId),
        enabled: !!quotationId
    })

    // Fetch receipt data & customer when open
    useEffect(() => {
        const loadCustomer = async () => {
            try {
                if (open && customerId) {
                    const res = await customerCatalogApi.getById(customerId)
                    if (res) {
                        handleSelectCustomer(res)
                    }
                }
            } catch (e) {
                console.error(e)
            }
        }
        loadCustomer()
    }, [open, customerId])

    useEffect(() => {
        // Set srCode from API response
        form.setValue('srCode', allQuotationByReceipt?.srCode ?? '')
        form.setValue('issueDate', allQuotationByReceipt?.srIssueDate || null)
        form.setValue('receivedDate', allQuotationByReceipt?.srReceivedDate || null)
        form.setValue('srMinistryName', allQuotationByReceipt?.srMinistryName ?? '')

        if (allQuotationByReceipt && allQuotationByReceipt?.sampleReciveDetails?.length > 0) {
            const newData = allQuotationByReceipt?.sampleReciveDetails?.map((item) => {
                return {
                    ...item,
                    id: item.id,
                    servicesId: item.servicesId,
                    srdName: item.srdName ?? '',
                    srdCode: item.srdCode ?? '',
                    srdParams: item?.srdParams ?? '',
                    srdState: item?.srdState ?? '',
                    srdAmount: item?.srdAmount ?? '',
                    srdProductionPlace: item?.srdProductionPlace || (allQuotationByReceipt as any).srProductionPlace || '',
                    srdRegulationCompare: item?.srdRegulationCompare || (allQuotationByReceipt as any).srRegulationCompare || ''
                }
            })
            setCurrentSamples(newData ?? [])
        }
    }, [allQuotationByReceipt])

    // Customer Handlers (Copy logic from QuotationAdd)
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setValue('telContact', value)

        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)

        if (!value) {
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            return
        }

        if (selectedCustomer || getValues('fullName')) {
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setValue('fullName', '')
            // Clear other fields...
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
                    // setCustomers(res.items)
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
        setValue('fullName', fullName)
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
        mutationFn: (data: any) => customerCatalogApi.update(selectedCustomer.id, data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật thông tin thành công' })
            setIsEditingCustomer(false)
        }
    })

    const createCustomerMutation = useMutation({
        mutationFn: customerCatalogApi.create,
        onSuccess: () => {
            toastSuccess({ keyLang: 'Thêm mới khách hàng thành công' })
        }
    })

    const createReceiptMutation = useMutation({
        mutationFn: (body: { id: number; data: any }) => receiptApi.update(body.id, body.data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Tạo phiếu nhận mẫu thành công' })
            setOpen(false)
            queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api-actived'] })
            // reset not
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
        }
    })

    const handleUpdateCustomer = () => {
        form.handleSubmit(onSubmit)()
    }

    const onSubmit: SubmitHandler<CustomerCatalogFormType> = (data) => {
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
            createCustomerMutation.mutate(payload)
        }

        console.log('currentSamples', currentSamples)
        const listReq = currentSamples?.map((item) => {
            return {
                id: item.id,
                servicesId: item.servicesId,
                srdEmplId: info.employeeId,
                srdCode: item.srdCode ?? '',
                srdName: item.srdName ?? '',
                srdParams: item?.srdParams ?? '',
                srdState: item?.srdState ?? '',
                srdAmount: item?.srdAmount ?? '',
                srdNote: item?.srdNote ?? '',
                srdProductionPlace: allQuotationByReceipt?.receiptFileId === 6 ? '' : item?.srdProductionPlace || '',
                srdRegulationCompare: allQuotationByReceipt?.receiptFileId === 5 ? '' : item?.srdRegulationCompare || '',
                srProductionPlace: allQuotationByReceipt?.receiptFileId === 6 ? '' : item?.srdProductionPlace || '',
                srRegulationCompare: allQuotationByReceipt?.receiptFileId === 5 ? '' : item?.srdRegulationCompare || ''
            }
        })

        const dataReceipt = {
            quotationId: quotationId,
            srCode: data.srCode ?? '',
            srReceivedDate: data.receivedDate,
            srIssueDate: data.issueDate,
            srEmplId: info.employeeId,
            srMinistryName: (getValues('srMinistryName') as string)?.trim() || undefined,
            srProductionPlace: listReq?.[0]?.srdProductionPlace,
            srRegulationCompare: listReq?.[0]?.srdRegulationCompare,
            sampleReciveDetailRequests: listReq
        }

        console.log('dataReceipt', dataReceipt)

        createReceiptMutation.mutate({
            id: allQuotationByReceipt?.id as number,
            data: dataReceipt
        })
    }

    const onInvalid = (errors: any) => {
        const firstErrorField = Object.keys(errors)[0]
        if (firstErrorField) {
            document.querySelector(`[name="${firstErrorField}"]`)?.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })
        }
    }

    const receivedDate = watch('receivedDate')
    const issueDate = watch('issueDate')

    useEffect(() => {
        if (receivedDate && issueDate) {
            trigger('receivedDate')
        }
    }, [issueDate])

    const handleUpdateField = useCallback((id: number, field: keyof SampleReciveDetailsResType, value: any) => {
        setCurrentSamples((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
    }, [])

    const handleClose = () => {
        openConfirm({
            title: 'Thông báo',
            description: (
                <div>
                    Phiếu nhận mẫu đã được sinh ra, nếu bạn hủy một số thông tin nhập vào sẽ không được lưu lại, bạn có thể cập
                    nhật lại các thông tin này sau.
                </div>
            ),
            actionText: 'Xác nhận',
            cancelText: 'Hủy',
            onConfirm: () => {
                setOpen(false)
                queryClient.invalidateQueries({ queryKey: ['receipt-get-all'] })
                queryClient.invalidateQueries({ queryKey: ['customer-quotation-api-actived'] })
            }
        })
    }

    useEnterAsTab(formRef, {
        onActionShortcut: handleClose,
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    return (
        <>
            <CustomDialog open={open} onOpenChange={setOpen}>
                <CustomDialogContent
                    className='h-[96vh] gap-0 rounded flex flex-col p-0 [&>button.absolute.right-4.top-4]:hidden'
                    style={{ width: '90vw' }}
                >
                    <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                        <CustomDialogTitle>{t('Tạo phiếu nhận mẫu')}</CustomDialogTitle>

                        {/* Progress Steps */}
                        {/* <div className='flex items-center gap-2 mx-auto'>
                            {['Báo giá', 'Nhận mẫu khách hàng', 'Chuyển mẫu phòng thí nghiệm', 'Trả kêt quả'].map(
                                (step, index) => {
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
                                                    className={`w-4 h-4 ${
                                                        isDone || isActive ? 'text-blue-500' : 'text-gray-400'
                                                    }`}
                                                />
                                            )}
                                        </div>
                                    )
                                }
                            )}
                        </div> */}

                        <ButtonsActionForm
                            onCancel={handleClose}
                            isSaving={updateCustomerMutation.isPending}
                            saveFormId='receipt-edit-form'
                        />
                    </CustomDialogHeader>

                    <div className='flex-1 overflow-hidden bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                        <FormProvider {...form}>
                            <form
                                className='rounded h-full flex flex-col'
                                id='receipt-edit-form'
                                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
                            >
                                <div className='p-3 bg-blue-50 border border-blue-200  text-blue-600 flex items-start gap-3'>
                                    <Info className='w-5 h-5 shrink-0 mt-0.5' />
                                    <div className='flex-1'>
                                        <h4 className='font-semibold text-sm'>Thông tin</h4>
                                        <p className='text-sm'>
                                            Phiếu chuyển mẫu đã sinh ra tự động với mã số mẫu tương ứng, nhập đầy đủ thông tin để
                                            cập nhật, nếu hủy thông tin có thể cập nhật bổ sung sau.
                                        </p>
                                    </div>
                                </div>

                                <div className='bg-white dark:bg-[#18181B] border-b border-gray-200 dark:border-gray-800 flex-1 flex flex-col pb-20'>
                                    <SampleDetailsTable
                                        onUpdateField={handleUpdateField}
                                        isEdit
                                        samples={currentSamples}
                                        onClose={() => {}} // No close here
                                        hideActions={true}
                                        form={<FormReceipt />}
                                        hideProductionPlace={
                                            Number(
                                                allQuotationByReceipt?.receiptFileId ||
                                                    (allQuotationByReceipt?.serviceQuotation as any)?.receiptFileId
                                            ) === 6
                                        }
                                        hideRegulationCompare={
                                            Number(
                                                allQuotationByReceipt?.receiptFileId ||
                                                    (allQuotationByReceipt?.serviceQuotation as any)?.receiptFileId
                                            ) === 5
                                        }
                                    />
                                </div>
                            </form>
                        </FormProvider>
                    </div>
                </CustomDialogContent>
            </CustomDialog>
        </>
    )
}
