import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Info, Download, Check } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { CustomLabel } from '~/components/customs/cus-label'
import { useTrans } from '~/hooks/use-trans'
import { toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import { DatepickerInput } from '~/components/customs/cus-datepicker'
import SuccessPopup from '~/components/customs/success-popup'
import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { formatDate } from '~/utils/format'
import { ReturnDetailsTable, type ReturnDetailType } from '../return-list/columns'
import { returnApi } from '../return.api'
import { cn } from '~/utils/cns'

interface ReturnEditProps {
    open: boolean
    setOpen: (open: boolean) => void
    id: number | null
    mode?: 'create' | 'edit'
    isView?: boolean
    isApprove?: boolean
    inline?: boolean
    onDownLoad?: (id: number) => void
    onDownLoadResult?: (id: number) => void
}

export default function ReturnEditNew({
    open,
    setOpen,
    id,
    mode = 'edit',
    isView = false,
    isApprove = false,
    inline = false,
    onDownLoad,
    onDownLoadResult
}: ReturnEditProps) {
    const t = useTrans()
    const { info } = useAuthStore()
    const queryClient = useQueryClient()
    const formRef = useRef<HTMLFormElement>(null)
    const { openConfirm } = useDialogConfirmStore()

    // Form Khách hàng

    console.log('mode', mode)

    const form = useForm({
        mode: 'onChange'
    })

    const {
        formState: { errors },
        setValue,
        clearErrors,
        watch,
        handleSubmit
    } = form

    // Trạng thái (State)

    const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
    const [showSuccess, setShowSuccess] = useState(false)
    const [validationError, setValidationError] = useState<string | null>(null)
    const saveActionRef = useRef<'save' | 'saveAndApprove' | 'approve'>('save')

    // Trạng thái dữ liệu phiếu trả kết quả
    const [currentDetails, setCurrentDetails] = useState<ReturnDetailType[]>([])
    const detailsRef = useRef<ReturnDetailType[]>([])

    const isEmployeeRoute = location.pathname.includes('/labs/returns/testing-results')
    const isResultsFinalRoute = location.pathname.includes('/labs/returns/results-final')
    // Dọn dẹp dữ liệu khi đóng modal
    useEffect(() => {
        if (!open) {
            form.reset()
            setSelectedCustomer(null)
            setCurrentDetails([])
            detailsRef.current = []

            setShowSuccess(false)
            setValidationError(null)
            saveActionRef.current = 'save'
        }
    }, [open, form])

    // Truy vấn dữ liệu (Chuyển tiếp) - cho trường hợp Tạo mới
    const { data: transferData } = useQuery({
        queryKey: ['transfer-detail', id, info?.employeeCompanyDepartment[0]?.departmentId],
        queryFn: () => {
            // Kiểm tra nếu mã nhân viên là 'erp.nimda' hoặc đang ở route Kết quả cuối cùng
            if (info?.empCode === 'erp.nimda' || isResultsFinalRoute) {
                // Nếu là admin hoặc kết quả cuối cùng, không truyền thêm tham số bộ lọc phòng ban
                return returnApi.getReturnByQuotationId(id!)
            } else {
                if (isEmployeeRoute) {
                    return returnApi.getReturnByQuotationId(
                        id!,
                        info?.employeeCompanyDepartment[0]?.departmentId,
                        info?.employeeId
                    )
                } else {
                    return returnApi.getReturnByQuotationId(id!, info?.employeeCompanyDepartment[0]?.departmentId)
                }
            }
        },
        enabled: open && mode === 'create' && !!id && !!info?.employeeCompanyDepartment[0]?.departmentId
    })

    // Truy vấn dữ liệu (Trả kết quả) - cho trường hợp Chỉnh sửa
    const { data: returnData } = useQuery({
        queryKey: ['return-by-quotation', id, info?.employeeCompanyDepartment?.[0]?.departmentId],
        queryFn: () => {
            if (info?.empCode === 'erp.nimda' || isResultsFinalRoute) {
                return returnApi.getReturnByQuotationId(id!)
            } else {
                if (isEmployeeRoute) {
                    return returnApi.getReturnByQuotationId(
                        id!,
                        info?.employeeCompanyDepartment[0]?.departmentId,
                        info?.employeeId
                    )
                } else {
                    return returnApi.getReturnByQuotationId(id!, info?.employeeCompanyDepartment[0]?.departmentId)
                }
            }
        },
        enabled:
            open &&
            mode === 'edit' &&
            !!id &&
            (info?.empCode === 'erp.nimda' || isResultsFinalRoute || !!info?.employeeCompanyDepartment?.[0]?.departmentId)
    })

    // Lấy dữ liệu chuyển tiếp và khách hàng khi mở modal
    useEffect(() => {
        if (open) {
            if (mode === 'create' && transferData) {
                // Set quotation ID để fetch services

                // Populate Customer Data
                if (transferData.serviceQuotation?.customerCatalog) {
                    handleSelectCustomer(transferData.serviceQuotation?.customerCatalog)
                }
            } else if (mode === 'edit' && returnData) {
                // Set quotation ID
                // Map details from Return - Lấy đầy đủ dữ liệu từ API

                console.log('returnData ==================>', returnData)

                const details: ReturnDetailType[] = (returnData.sampleReturnDetails || []).map((item, index) => {
                    const rawMethod = item?.servicesCatalog?.srtdMethod || ''
                    const rawUnit = item?.servicesCatalog?.srtdUnit || ''
                    const rawLod = item?.servicesCatalog?.srtdLodValue || ''
                    const methodOpts = rawMethod
                        .split('<br>')
                        .map((s: string) => s.trim())
                        .filter(Boolean)
                    const unitOpts = rawUnit
                        .split('<br>')
                        .map((s: string) => s.trim())
                        .filter(Boolean)
                    const lodOpts = rawLod
                        .split('<br>')
                        .map((s: string) => s.trim())
                        .filter(Boolean)

                    // Giá trị đã lưu (srtdMethod trên detail là giá trị đơn đã chọn trước đó)
                    const savedMethod = (item as any)?.srtdMethod || ''
                    const savedUnit = (item as any)?.srtdUnit || ''
                    const savedLod = (item as any)?.srtdLodValue || ''

                    return {
                        stt: index + 1,
                        id: item.id,
                        sampleCode: item.srdCode || '',
                        indicator: item.serviceName || '',
                        methodOptions: rawMethod,
                        method: savedMethod || (methodOpts.length === 1 ? methodOpts[0] : ''),
                        result: item.srtdResultValue || '',
                        unitOptions: rawUnit,
                        unit: savedUnit || (unitOpts.length === 1 ? unitOpts[0] : ''),
                        lodOptions: rawLod,
                        lod: savedLod || (lodOpts.length === 1 ? lodOpts[0] : ''),
                        note: item.srtdNote || '',
                        qdId: item.qdId || 0,
                        servicesId: item.servicesId,

                        srtdUpdateDate: (item as any)?.srtdUpdateDate,
                        srtdEmplUpdateId: (item as any)?.srtdEmplUpdateId,
                        emplUpdate: (item as any)?.emplUpdate,
                        performer:
                            item.sampleReturnEmplDetails &&
                            Array.isArray(item.sampleReturnEmplDetails) &&
                            item.sampleReturnEmplDetails.length > 0
                                ? item.sampleReturnEmplDetails
                                      ?.map((i) => i?.srtdEmplPerformId)
                                      ?.filter(Boolean)
                                      .join(',')
                                : item.srtdEmplPerformId
                                  ? Array.isArray(item.srtdEmplPerformId)
                                      ? item.srtdEmplPerformId
                                            .map((p: any) => (typeof p === 'object' ? p.srtdEmplPerformId : p))
                                            .join(',')
                                      : String(item.srtdEmplPerformId)
                                  : undefined,
                        isActived: (item as any)?.isActived ?? 1,
                        departmentName: (item as any)?.departmentName || '',
                        departmentId: (item as any)?.departmentId || 0
                    }
                })
                setCurrentDetails(details)
                detailsRef.current = details

                // Populate Customer Data from serviceQuotation
                if (returnData.serviceQuotation?.customerCatalog) {
                    handleSelectCustomer(returnData.serviceQuotation.customerCatalog)
                }

                // Populate Form Fields - Lấy đầy đủ thông tin lưu trữ
                // setValue('version', returnData.srtVersion?.trim() || '')
                // setValue('documentNo', returnData.srtDocumentNo || '')
                // setValue('effectiveDate', returnData.srtEffectiveDate ? returnData.srtEffectiveDate : '')
                setValue('returnDate', returnData.returnDate ? returnData.returnDate : '')
            }
        }
    }, [open, mode, transferData, returnData])

    // Khi có quotation data, merge với transfer details
    useEffect(() => {
        if (transferData && mode === 'create') {
            // Map details from Transfer và merge với quotation services
            const details: ReturnDetailType[] = (transferData.sampleReturnDetails || []).map((item, index) => {
                const rawMethod = (item as any)?.servicesCatalog?.srtdMethod || item.srtdMethod || ''
                const rawUnit = (item as any)?.servicesCatalog?.srtdUnit || (item as any)?.srtdUnit || ''
                const rawLod = (item as any)?.servicesCatalog?.srtdLodValue || (item as any)?.srtdLodValue || ''
                const methodOpts = rawMethod
                    .split('<br>')
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                const unitOpts = rawUnit
                    .split('<br>')
                    .map((s: string) => s.trim())
                    .filter(Boolean)
                const lodOpts = rawLod
                    .split('<br>')
                    .map((s: string) => s.trim())
                    .filter(Boolean)

                return {
                    stt: index + 1,
                    id: item.id,
                    sampleCode: item.srdCode || '',
                    indicator: item?.serviceName || '',
                    methodOptions: rawMethod,
                    method: methodOpts.length === 1 ? methodOpts[0] : '',
                    result: '',
                    unitOptions: rawUnit,
                    unit: unitOpts.length === 1 ? unitOpts[0] : '',
                    lodOptions: rawLod,
                    lod: lodOpts.length === 1 ? lodOpts[0] : '',
                    note: '',
                    qdId: item?.qdId || 0,
                    servicesId: item.servicesId,
                    performer:
                        item.srtdEmplPerformIds && Array.isArray(item.srtdEmplPerformIds) && item.srtdEmplPerformIds.length > 0
                            ? item.srtdEmplPerformIds.join(',')
                            : item.srtdEmplPerformId
                              ? Array.isArray(item.srtdEmplPerformId)
                                  ? item.srtdEmplPerformId
                                        .map((p: any) => (typeof p === 'object' ? p.srtdEmplPerformId : p))
                                        .join(',')
                                  : String(item.srtdEmplPerformId)
                              : undefined,
                    isActived: (item as any)?.isActived ?? 1,
                    departmentName: (item as any)?.departmentName || '',
                    departmentId: (item as any)?.departmentId || 0
                }
            })
            setCurrentDetails(details)
            detailsRef.current = details
        }
    }, [transferData, mode])

    // Các hàm xử lý cập nhật dữ liệu
    const handleUpdateField = useCallback((index: number, field: keyof ReturnDetailType, value: any) => {
        console.log('field', field)

        setCurrentDetails((prev) => {
            const next = prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
            detailsRef.current = next
            return next
        })
    }, [])

    const handleUpdateItemsPerformer = useCallback((indices: number[], performerId: string) => {
        setCurrentDetails((prev) => {
            const next = prev.map((item, i) => (indices.includes(i) ? { ...item, performer: performerId } : item))
            detailsRef.current = next
            return next
        })
    }, [])

    const handleSendToManager = useCallback((indices: number[]) => {
        setCurrentDetails((prev) => {
            const next = prev.map((item, i) => (indices.includes(i) ? { ...item, isActived: 3 } : item))
            detailsRef.current = next
            return next
        })
    }, [])

    const handleApproveSelected = useCallback((indices: number[]) => {
        setCurrentDetails((prev) => {
            const next = prev.map((item, i) => (indices.includes(i) ? { ...item, isActived: 5 } : item))
            detailsRef.current = next
            return next
        })
    }, [])

    const handleRejectSelected = useCallback((indices: number[]) => {
        setCurrentDetails((prev) => {
            const next = prev.map((item, i) => (indices.includes(i) ? { ...item, isActived: 4 } : item))
            detailsRef.current = next
            return next
        })
    }, [])

    const handleSelectCustomer = (customer: any) => {
        setSelectedCustomer(customer)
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
    }

    const updateCustomerMutation = useMutation({
        mutationFn: (data: any) => customerCatalogApi.update(selectedCustomer?.id, data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật thông tin thành công' })
        }
    })

    const updateReturnMutation = useMutation({
        mutationFn: (data: any) => returnApi.update(mode === 'create' ? transferData?.id! : (returnData?.id as number), data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật phiếu trả kết quả thành công'
            })
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api-return-actived'] })
            queryClient.invalidateQueries({ queryKey: ['quotation-waiting-return'] })
            queryClient.invalidateQueries({ queryKey: ['sample-return-list'] })
            queryClient.invalidateQueries({ queryKey: ['pending-test-items-by-performer'] })

            setOpen(false)
        }
    })

    const approveSampleReturnMutation = useMutation({
        mutationFn: (id: number) => returnApi.approvedSampleReturn(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sample-return-list'] })
            // reset notification
            queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })
            queryClient.invalidateQueries({ queryKey: ['pending-test-items-by-performer'] })
            setShowSuccess(true)
        }
    })

    const onSubmit = (data: any) => {
        const isApproval = saveActionRef.current === 'saveAndApprove' || saveActionRef.current === 'approve' || isApprove
        setValidationError(null)

        // if (isApproval) {
        //     if (!data.documentNo || !data.version || !data.effectiveDate || !data.returnDate) {
        //         setValidationError('Vui lòng nhập đầy đủ thông tin: Số tài liệu, Lần ban hành, Ngày hiệu lực, Ngày trả kết quả')
        //         document.querySelector('.custom-dialog-content')?.scrollTo({ top: 0, behavior: 'smooth' })
        //         return
        //     }
        // }

        const sourceData = mode === 'create' ? transferData : returnData
        const commonPayload = {
            quotationId: sourceData?.quotationId || 0,
            sampleReceiptId: sourceData?.sampleReceiptId || 0,
            srtEmplId: info?.id || 0,
            srtEmplApprovedId: sourceData?.srtEmplApprovedId || null,
            srtCreatedAt: Math.floor(Date.now() / 1000),
            srtVersion: data.version || 'V2',
            srtDocumentNo: data.documentNo || '01',
            srtEffectiveDate: data.effectiveDate,
            approvedDate: sourceData?.approvedDate || null,
            returnDate: data.returnDate || null,
            isActived: isApproval ? 1 : returnData?.isActived ? returnData?.isActived : 0,
            sampleReturnDetailRequests: detailsRef.current.map((detail) => {
                let shouldUpdate = true

                if (mode === 'edit' && returnData?.sampleReturnDetails) {
                    const originalItem = returnData.sampleReturnDetails.find((item: any) => item.id === detail.id)
                    if (originalItem) {
                        const compare = (a: any, b: any) => (a ?? '') == (b ?? '')
                        const currentPerformerIds = detail.performer
                            ? String(detail.performer)
                                  .split(',')
                                  .filter(Boolean)
                                  .map((id) => id.trim())
                                  .sort()
                                  .join(',')
                            : ''
                        const originalPerformers = originalItem.srtdEmplPerformId
                        const originalPerformerIds = Array.isArray(originalPerformers)
                            ? originalPerformers
                                  .map((p: any) => String(typeof p === 'object' ? p.srtdEmplPerformId : p))
                                  .sort()
                                  .join(',')
                            : originalPerformers
                              ? String(originalPerformers)
                              : ''

                        const isChanged =
                            !compare(originalItem.srtdMethod, detail.method) ||
                            !compare(originalItem.srtdResultValue, detail.result) ||
                            !compare(originalItem.srtdUnit, detail.unit) ||
                            !compare(originalItem.srtdLodValue, detail.lod) ||
                            !compare(originalItem.srtdNote, detail.note) ||
                            !compare(originalItem.isActived, detail.isActived) ||
                            currentPerformerIds !== originalPerformerIds

                        shouldUpdate = isChanged
                    }
                }

                return {
                    id: detail.id || 0,
                    qdId: detail.qdId || 0,
                    servicesId: detail.servicesId || 0,
                    srdCode: detail.sampleCode,
                    srtdMethod: detail.method,
                    srtdUnit: detail.unit,
                    srtdLodValue: detail.lod,
                    srtdResultValue: detail.result,
                    srtdNote: detail.note,
                    srtdEmplPerformIds: detail.performer
                        ? String(detail.performer)
                              .split(',')
                              .filter(Boolean)
                              .map((empId) => Number(empId.trim()))
                        : [],
                    srtdEmplPerformId: detail.performer ? Number(String(detail.performer).split(',')[0]) : 0,
                    sampleReturnId: sourceData?.id || 0,
                    departmentId: info?.employeeCompanyDepartment?.[0]?.departmentId || 0,
                    srtdEmplUpdateId: shouldUpdate ? info?.id || 0 : detail.srtdEmplUpdateId || 0,
                    srtdUpdateDate: shouldUpdate ? Math.floor(Date.now() / 1000) : detail.srtdUpdateDate || null,
                    isActived: detail.isActived
                }
            })
        }

        if (isResultsFinalRoute && isApproval) {
            approveSampleReturnMutation.mutate(mode === 'create' ? transferData?.id! : (returnData?.id as number))
            return
        }

        console.log('commonPayload', commonPayload)

        if (isApproval && isApprove) {
            // Nếu là hành động duyệt trực tiếp
            // Cần cập nhật dữ liệu trước khi duyệt?
            // Receipt Edit updates then approves.
            // We will update first then approve if needed.
            // But if isApprove mode, we assume data is correct or we update it too?
            // Nếu ở chế độ duyệt, cập nhật dữ liệu mảng mới rồi mới duyệt
            // Giống như ReceiptEdit: cập nhật rồi mới gọi API duyệt
            updateReturnMutation.mutate(commonPayload, {
                onSuccess: () => {
                    approveSampleReturnMutation.mutate(mode === 'create' ? transferData?.id! : (returnData?.id as number))
                }
            })
        } else if (isApproval && !isApprove) {
            // Lưu và Duyệt
            updateReturnMutation.mutate(commonPayload, {
                onSuccess: () => {
                    approveSampleReturnMutation.mutate(mode === 'create' ? transferData?.id! : (returnData?.id as number))
                }
            })
        } else {
            updateReturnMutation.mutate(commonPayload)
        }
    }

    const handleClose = () => {
        openConfirm({
            title: 'Thông báo',
            description: (
                <div>
                    Phiếu chuyển kết quả đã được tạo. Nếu bạn hủy thao tác lưu, mọi thông tin vừa nhập sẽ không được ghi nhận; bạn
                    vẫn có thể cập nhật lại sau trong danh sách.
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

    const effectiveDate = watch('effectiveDate')
    const returnDate = watch('returnDate')

    useEffect(() => {
        if (effectiveDate && returnDate) {
            form.trigger('effectiveDate')
        }
    }, [returnDate])

    const handleConfirm = async () => {
        const isApproveAction = saveActionRef.current === 'approve' || saveActionRef.current === 'saveAndApprove' || isApprove

        if (mode === 'edit' || isApproveAction) {
            openConfirm({
                title: isApproveAction ? t('Duyệt phiếu trả kết quả') : t('Xác nhận thay đổi'),
                actionText: t('Xác nhận'),
                cancelText: t('Hủy'),
                description: (
                    <div>
                        <p>
                            Bạn có chắc chắn muốn{' '}
                            <strong className='text-destructive'>{isApproveAction ? 'duyệt' : 'cập nhật'}</strong> phiếu chuyển
                            kết quả này?. Sau khi {isApproveAction ? 'duyệt' : 'lưu'} sẽ không thể thay đổi.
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
                    // Logic check status if needed
                    saveActionRef.current = 'saveAndApprove'
                    handleSubmit(handleConfirm)()
                }
            }
        ]
    })

    const buttons = useMemo(() => {
        if (isApprove || mode !== 'edit') return []

        // Trạng thái 0: Mọi người có thể Lưu. Lưu & Duyệt chỉ dành cho route Kết quả cuối cùng.
        if (returnData?.isActived == 0) {
            const actions = []

            // Chỉ hiển thị nút Duyệt nếu ở route Kết quả cuối cùng
            if (isResultsFinalRoute) {
                actions.push({
                    label: t('Duyệt'),
                    type: 'button',
                    color: 'success',
                    shortcut: 'F8',
                    onClick: () => {
                        saveActionRef.current = 'approve'
                        handleConfirm()
                    }
                })
            }

            actions.push({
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
                    handleSubmit(handleConfirm)()
                }
            })

            return actions
        }

        // Trạng thái 1: Chỉ Admin mới có quyền Lưu
        if (returnData?.isActived == 1 && info?.empCode === 'erp.nimda') {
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
                        handleSubmit(handleConfirm)()
                    }
                }
            ]
        }

        return []
    }, [
        isApprove,
        mode,
        returnData?.isActived,
        info?.empCode,
        t,
        handleConfirm,
        form,
        handleSubmit,
        saveActionRef,
        isResultsFinalRoute
    ])

    console.log('currentDetails', currentDetails)

    if (showSuccess) {
        return (
            <SuccessPopup
                open={true}
                onClose={() => {
                    setShowSuccess(false)
                    setOpen(false)
                }}
                title='Duyệt phiếu trả kết quả thành công'
                description='Phiếu trả kết quả đã được chuyển tới trạng thái đã duyệt.'
            />
        )
    }

    const content = (
        <div className={cn('flex flex-col h-full bg-white dark:bg-zinc-900', inline ? 'border-t border-blue-100 shadow-sm' : '')}>
            {inline ? (
                <div className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0 bg-blue-50/50'>
                    <h2 className='text-lg font-semibold text-blue-700'>
                        {isView ? (
                            t('Chi tiết phiếu trả kết quả')
                        ) : (
                            <>
                                {isApprove
                                    ? t('Duyệt phiếu trả kết quả')
                                    : mode === 'create'
                                      ? t('Tạo phiếu trả kết quả')
                                      : isEmployeeRoute || isResultsFinalRoute
                                        ? t('Cập nhật phiếu kết quả')
                                        : t('Chỉnh sửa phiếu trả kết quả')}
                            </>
                        )}
                    </h2>
                    <div className='flex gap-4 items-center'>
                        <div className='flex gap-2 items-center'>
                            <CustomLabel className='whitespace-nowrap '>Ngày trả kết quả</CustomLabel>
                            <div className='w-[150px]'>
                                {isView || isEmployeeRoute || isResultsFinalRoute ? (
                                    <div className='flex-1 text-gray-700 min-h-[32px] flex items-center'>
                                        {watch('returnDate') ? formatDate(Number(watch('returnDate'))) : '--'}
                                    </div>
                                ) : (
                                    <DatepickerInput
                                        isDisabled={isView || isResultsFinalRoute}
                                        control={form.control}
                                        name='returnDate'
                                        placeholder='dd/mm/yyyy'
                                        errors={errors}
                                        className='h-8'
                                    />
                                )}
                            </div>
                        </div>

                        {!isView && (
                            <div className='flex gap-2'>
                                {inline && returnData?.isActived === 0 && (
                                    <>
                                        <CustomButton
                                            type='button'
                                            color={'primary'}
                                            mode='outline'
                                            size='sm'
                                            className='h-8'
                                            onClick={() => onDownLoad?.(id!)}
                                        >
                                            <Download className='size-4 mr-1' />
                                            Tải phiếu chuyển
                                        </CustomButton>
                                        <CustomButton
                                            type='button'
                                            color={'success'}
                                            size='sm'
                                            className='h-8'
                                            onClick={() => {
                                                saveActionRef.current = 'approve'
                                                handleConfirm()
                                            }}
                                        >
                                            <Check className='size-4 mr-1' />
                                            Duyệt
                                        </CustomButton>
                                    </>
                                )}
                                {inline && returnData?.isActived === 1 && (
                                    <CustomButton
                                        type='button'
                                        color={'success'}
                                        mode='outline'
                                        size='sm'
                                        className='h-8'
                                        onClick={() => onDownLoadResult?.(id!)}
                                    >
                                        <Download className='size-4 mr-1' />
                                        Tải kết quả
                                    </CustomButton>
                                )}
                                <ButtonsActionForm
                                    onCancel={() => {
                                        if (mode === 'edit' || isApprove || inline) {
                                            setOpen(false)
                                        } else {
                                            handleClose()
                                        }
                                    }}
                                    isSaving={
                                        updateCustomerMutation.isPending ||
                                        updateReturnMutation.isPending ||
                                        approveSampleReturnMutation.isPending
                                    }
                                    saveFormId='return-edit-form'
                                    titleSubmit={undefined}
                                    onSubmitType={'primary'}
                                    hideSubmit={!isApprove && mode === 'edit'}
                                    buttons={buttons as any}
                                    onSubmit={() => (saveActionRef.current = 'save')}
                                />
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                    <CustomDialogTitle>
                        {isView ? (
                            t('Chi tiết phiếu trả kết quả')
                        ) : (
                            <>
                                {isApprove
                                    ? t('Duyệt phiếu trả kết quả')
                                    : mode === 'create'
                                      ? t('Tạo phiếu trả kết quả')
                                      : isEmployeeRoute || isResultsFinalRoute
                                        ? t('Cập nhật phiếu kết quả')
                                        : t('Chỉnh sửa phiếu trả kết quả')}
                            </>
                        )}
                    </CustomDialogTitle>
                    <div className='flex gap-2 items-center'>
                        <CustomLabel className='whitespace-nowrap '>Ngày trả kết quả</CustomLabel>
                        <div className='w-[150px]'>
                            {isView || isEmployeeRoute || isResultsFinalRoute ? (
                                <div className='flex-1 text-gray-700 min-h-[32px] flex items-center'>
                                    {watch('returnDate') ? formatDate(Number(watch('returnDate'))) : '--'}
                                </div>
                            ) : (
                                <DatepickerInput
                                    isDisabled={isView || isResultsFinalRoute}
                                    control={form.control}
                                    name='returnDate'
                                    placeholder='dd/mm/yyyy'
                                    errors={errors}
                                    className='h-8'
                                />
                            )}
                        </div>
                    </div>

                    {!isView && (
                        <ButtonsActionForm
                            onCancel={() => {
                                if (mode === 'edit' || isApprove || inline) {
                                    setOpen(false)
                                } else {
                                    handleClose()
                                }
                            }}
                            isSaving={
                                updateCustomerMutation.isPending ||
                                updateReturnMutation.isPending ||
                                approveSampleReturnMutation.isPending
                            }
                            saveFormId='return-edit-form'
                            titleSubmit={undefined}
                            onSubmitType={'primary'}
                            hideSubmit={!isApprove && mode === 'edit'}
                            buttons={buttons as any}
                            onSubmit={() => (saveActionRef.current = 'save')}
                        />
                    )}

                    {isView && (
                        <div className='flex items-center gap-2'>
                            {returnData?.isActived === 0 && (
                                <CustomButton
                                    type='button'
                                    color={'success'}
                                    onClick={() => {
                                        openConfirm({
                                            title: t('Duyệt phiếu trả kết quả'),
                                            description: (
                                                <div>
                                                    Bạn có chắc chắn muốn <strong className='text-destructive'>duyệt</strong>{' '}
                                                    phiếu trả kết quả này?
                                                </div>
                                            ),
                                            actionText: t('Xác nhận'),
                                            cancelText: t('Hủy'),
                                            onConfirm: () => approveSampleReturnMutation.mutate(returnData.id)
                                        })
                                    }}
                                    mode='solid'
                                    size='sm'
                                >
                                    Duyệt phiếu
                                </CustomButton>
                            )}
                            <CustomButton type='button' color={'primary'} onClick={() => setOpen(false)} mode='outline' size='sm'>
                                Đóng
                            </CustomButton>
                        </div>
                    )}
                </CustomDialogHeader>
            )}

            <div className='flex-1 overflow-hidden bg-[#f9f9f9] dark:bg-[#1e1e1e] '>
                <FormProvider {...form}>
                    <form
                        className='rounded h-full flex flex-col gap-3'
                        id='return-edit-form'
                        onSubmit={handleSubmit(handleConfirm)}
                        // ref={formRef}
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
                        {/* Phần dưới: Bảng dữ liệu */}
                        <div
                            className={cn(
                                'bg-white dark:bg-[#18181B] dark:border-gray-800 flex-1 flex flex-col',
                                inline ? 'pb-4' : 'pb-20'
                            )}
                        >
                            <ReturnDetailsTable
                                details={currentDetails}
                                isEdit={!isView && !isResultsFinalRoute}
                                onUpdateField={handleUpdateField}
                                onUpdateItemsPerformer={handleUpdateItemsPerformer}
                                onSendToManager={handleSendToManager}
                                onApproveSelected={handleApproveSelected}
                                onRejectSelected={handleRejectSelected}
                            />
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    )

    if (inline) return content

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent
                className={`h-[96vh] gap-0 rounded flex flex-col p-0  [&>button.absolute.right-4.top-4]:hidden`}
                style={{ width: '90vw' }}
            >
                {content}
            </CustomDialogContent>
        </CustomDialog>
    )
}
