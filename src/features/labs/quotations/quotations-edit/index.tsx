import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
// import { useNavigate } from 'react-router-dom'
import { ArrowBigRight, FlaskRound, ReceiptText, SearchIcon, UserIcon } from 'lucide-react'

import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
import { customerSchema, type CustomerCatalogFormType } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.schema'
import { customerServiceTypeApi } from '~/features/customers/defines/cr-service-type/cr-service-type.api'
import { employeeApi } from '~/features/hrm/employees/employee.api'

import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useTrans } from '~/hooks/use-trans'

import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import LangText from '~/components/lang-text'

import { Input } from '~/shadcn/input'

type MobileTab = 'customer' | 'detail'

interface QuotationEditProps {
    open: boolean
    setOpen: (open: boolean) => void
    selectedId: number
    idCustomer: number
    isView?: boolean
}

import { CustomDropdownInput, CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { quotationApi } from '../quotation.api'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { QuotationConfirmation } from '../quotation-add/quotation-confirmation'
import { queryClient } from '~/config/query-client.config'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { ServiceSelectionUpdate } from '../quotation-add/service-selection-test'
import type { QuotationServiceItemType } from '../quotation.type'
import SuccessPopup from '~/components/customs/success-popup'
import { customerTypeApi } from '~/features/customers/defines/cr-define-type/cr-define-type.api'
import { Button } from '~/shadcn/button'
import { QuotationFooter } from '../quotation-add/footer-form'
import { EmployeeCombobox } from '~/components/customs/employee-combobox'

export default function QuotationEdit({ idCustomer, selectedId, open, setOpen, isView = false }: QuotationEditProps) {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [showSuccess, setShowSuccess] = useState(false)

    const [isChangePrice, setIsChangePrice] = useState(false)

    // Khởi tạo React Hook Form với schema validation cho thông tin khách hàng
    const form = useForm({
        resolver: zodResolver(customerSchema()),
        mode: 'onChange'
    })

    // const navigate = useNavigate()
    const { info } = useAuthStore() // Thông tin người dùng hiện

    const formRef = useRef<HTMLFormElement>(null)
    // ref dùng để quản lý hook shortcut nào hoạt động

    // Quản lý trạng thái giao diện UI
    const [isBillingExpanded, setIsBillingExpanded] = useState(false) // Mở rộng/thu gọn thông tin hóa đơn
    const [billingType, setBillingType] = useState<'same' | 'different'>('same') // Loại thông tin xuất hóa đơn
    const [selectedCategory, setSelectedCategory] = useState<string | number | boolean>('all') // Lọc theo phân loại dịch vụ

    // Quản lý dữ liệu tìm kiếm khách hàng
    const [customers, setCustomers] = useState<any[]>([]) // Danh sách khách hàng gợi ý
    const [showCustomerResults, setShowCustomerResults] = useState(false) // Hiển thị dropdown gợi ý
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Quản lý tìm kiếm dịch vụ với debouncing
    const [serviceSearch, setServiceSearch] = useState('')
    const [debouncedServiceSearch, setDebouncedServiceSearch] = useState('')

    // Hiệu ứng Debounce cho thanh tìm kiếm dịch vụ (trì hoãn 500ms)
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedServiceSearch(serviceSearch)
        }, 500)

        return () => {
            clearTimeout(handler)
        }
    }, [serviceSearch])

    // Quản lý trạng thái lựa chọn dịch vụ và báo giá
    const [totalPrice, setTotalPrice] = useState(0) // Tổng tiền hàng (chưa giảm)
    const [totalSelected, setTotalSelected] = useState(0) // Số lượng dịch vụ đã chọn
    const [selectedServices, setSelectedServices] = useState<QuotationServiceItemType[]>([]) // Danh sách objects dịch vụ
    const [selectedServicesTree, setSelectedServicesTree] = useState<CusServiceCatalogResType[]>([]) // Cấu trúc cây dịch vụ đã chọn
    const [showConfirm, setShowConfirm] = useState(false) // Trạng thái hiển thị dialog xác nhận cuối cùng
    const [confirmData, setConfirmData] = useState<any>(null) // Dữ liệu payload chuẩn bị lưu
    const [discount, setDiscount] = useState<number>(0) // Số tiền giảm giá
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null) // Khách hàng đã chọn từ hệ thống
    const [isEditingCustomer, setIsEditingCustomer] = useState(false) // Trạng thái đang chỉnh sửa thông tin khách hàng
    const [saveAction, setSaveAction] = useState<'save' | 'saveAndApprove'>('save')

    // Lấy danh sách phân loại dịch vụ từ API
    const { data: serviceTypeOptionsData } = useQuery({
        queryKey: ['service-catalog-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            })
    })

    // Quản lý tìm kiếm nhân viên với debouncing
    const [employeeSearch, setEmployeeSearch] = useState('')
    const [debouncedEmployeeSearch, setDebouncedEmployeeSearch] = useState('')

    // Debounce cho tìm kiếm nhân viên - giảm từ 500ms xuống 300ms để responsive hơn
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedEmployeeSearch(employeeSearch)
        }, 300)

        return () => {
            clearTimeout(handler)
        }
    }, [employeeSearch])

    // Lấy danh sách nhân viên để chọn người lập báo giá
    const { data: employeeData, isFetching: isEmployeeFetching } = useQuery({
        queryKey: ['employees-for-quotation', debouncedEmployeeSearch],
        queryFn: () =>
            employeeApi.getAll({
                companyId: info?.companyId || 0,
                isActived: 1,
                pageNumber: 1,
                pageSize: 50,
                search: debouncedEmployeeSearch
            }),
        placeholderData: (previousData) => previousData // Giữ data cũ khi đang fetch để tránh flicker
    })

    // Memoize employee options
    const employeeOptions = useMemo(() => {
        if (!employeeData?.items) return []
        return employeeData.items.map((emp) => {
            const fullName = `${emp.empFirstName || ''} ${emp.empLastName || ''}`.trim()
            const displayName = fullName || emp.empCode || `NV-${emp.id}`
            return {
                value: emp.id,
                label: emp.empCode ? `${emp.empCode} - ${displayName}` : displayName
            }
        })
    }, [employeeData])

    const { data: detailQuotation } = useQuery({
        queryKey: ['detail-quotation', selectedId],
        queryFn: () => quotationApi.getById(selectedId),
        enabled: !!selectedId
    })

    const { data: customerDetail } = useQuery({
        queryKey: ['customer-detail', idCustomer],
        queryFn: () => customerCatalogApi.getById(idCustomer),
        enabled: !!idCustomer
    })

    const { data: typeDataOptions } = useQuery({
        queryKey: ['type'],
        queryFn: () =>
            customerTypeApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusTypeName }))]
    })

    console.log('detailQuotation', detailQuotation)
    console.log('selectedServices', selectedServices)

    useEffect(() => {
        if (open && detailQuotation) {
            const customer = detailQuotation.customerCatalog
            if (customer) {
                const fullName =
                    customer.fullName?.replace('$', '') || [customer.firstName, customer.lastName].filter(Boolean).join(' ')

                form.reset({
                    telContact: customerDetail?.telContact || '',
                    fullName: fullName,
                    address: customerDetail?.address || '',
                    contactPerson: customerDetail?.contactPerson,
                    taxCode: customerDetail?.taxCode ?? '',
                    email: customerDetail?.email ?? '',
                    companyName: customerDetail?.companyName ?? '',
                    companyAddress: customer?.companyAddress ?? '',
                    companyTaxCode: customerDetail?.companyTaxCode ?? '',
                    companyEmail: customerDetail?.companyEmail ?? '',
                    typeId: customerDetail?.typeId ?? 0,
                    emplId: detailQuotation.emplId || info?.employeeId || 0,
                    cusIntermediaryContactPerson: customerDetail?.cusIntermediaryContactPerson || '',
                    cusIntermediaryTelContact: customerDetail?.cusIntermediaryTelContact || ''
                })
                setSelectedCustomer(customerDetail)
            }

            const mappedServices = detailQuotation.serviceQuotationDetail.map((item: any) => ({
                id: item.serviceId,
                servPrice: item.qdPrice,
                quantity: item.quantity,
                qdContractorName: item.qdContractorName,
                qdContractorPrice: item.qdContractorPrice,
                isFastTest: item.isFastTest || false,
                isUrgentTest: item.isUrgentTest || false,
                isUpdatedPricing: true
            }))

            setSelectedServices(mappedServices)

            // set tổng tiền ban đầu
            setTotalPrice(detailQuotation.quotationTotal || 0)
            setDiscount(detailQuotation.quotationDiscountTotal || 0)
            setTotalSelected(mappedServices.length)
        }
    }, [open, detailQuotation, customerDetail, info?.employeeId])

    useEffect(() => {
        setIsChangePrice(false)
    }, [selectedId])

    // Memoize danh sách options để tránh render lại Dropdown vô ích
    const serviceTypeOptions = useMemo(() => {
        if (!serviceTypeOptionsData) return [{ label: 'Tất cả phân loại', value: 'all' }]
        return [
            { label: 'Tất cả phân loại', value: 'all' },
            ...serviceTypeOptionsData.map((item) => ({ value: item.id, label: item.stName }))
        ]
    }, [serviceTypeOptionsData])

    // Trích xuất danh sách IDs để truyền xuống component con ServiceSelection
    const selectedServiceIds = useMemo(() => selectedServices.map((s) => s.id), [selectedServices])

    // Mutation xử lý việc tạo mới báo giá/khách hàng (giả lập hoặc gọi API)
    const createEmployeeMutation = useMutation({
        mutationFn: customerCatalogApi.create,
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Thêm mới khách hàng thành công'
            })
            // navigate('/crm/customer-catalog')
            setOpen(false)
        }
    })

    // Mutation cập nhật thông tin khách hàng
    const updateCustomerMutation = useMutation({
        mutationFn: (data: any) => customerCatalogApi.update(selectedCustomer.id, data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật thông tin thành công'
            })
            setIsEditingCustomer(false)
        }
    })

    // Thông báo lỗi nếu dữ liệu form không hợp lệ
    useEffect(() => {
        if (Object.keys(form.formState.errors).length > 0) {
            toastError({
                keyLang: 'Vui lòng kiểm tra lại dữ liệu'
            })
        }
    }, [form.formState.errors])

    /**
     * Tự động dọn dẹp (Cleanup) toàn bộ dữ liệu khi đóng dialog
     * Giúp form luôn sạch sẽ cho lần mở tiếp theo
     */
    useEffect(() => {
        if (!open) {
            form.reset()
            setSelectedServices([])
            setSelectedServicesTree([])
            setTotalPrice(0)
            setTotalSelected(0)
            setDiscount(0)
            setCustomers([])
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsBillingExpanded(false)
            setConfirmData(null)
            setServiceSearch('')
            setDebouncedServiceSearch('')
            setIsEditingCustomer(false)
            setShowSuccess(false)
        }
    }, [open])

    /**
     * Xử lý gửi form lưu khách hàng mới hoặc cập nhật
     */
    const onSubmit: SubmitHandler<CustomerCatalogFormType> = (data) => {
        const trimmed = (data.fullName || '').trim().replace(/\s+/g, ' ')
        const parts = trimmed.split(' ')

        const payload = {
            ...data,
            companyImageBase64: data.companyImageBase64,
            firstName: parts[0],
            lastName: parts.slice(1).join(' ') ?? '',
            userId: info?.id,
            companyEmail: data.companyEmail ? data.companyEmail : undefined,
            // Default gender to true if not set or handled differently,
            // but we aren't collecting gender anymore so we might need a default.
            // Schema default is 1.
            gender: data.gender === 1
        }

        if (isEditingCustomer && selectedCustomer) {
            updateCustomerMutation.mutate(payload)
        } else {
            createEmployeeMutation.mutate(payload)
        }
    }

    // Hàm xử lý riêng cho nút Lưu khi đang sửa
    const handleUpdateCustomer = () => {
        form.handleSubmit(onSubmit)()
    }

    const {
        register,
        formState: { errors },
        setValue,
        getValues,
        clearErrors
    } = form

    /**
     * Xử lý thay đổi số điện thoại: Tìm kiếm khách hàng hiện hữu trong hệ thống
     */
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

        // Khi người dùng gõ mới, nếu đang có selectedCustomer, clear nó đi
        // Đồng thời clear các field thông tin cũ để tránh nhầm lẫn
        if (selectedCustomer || getValues('fullName')) {
            setSelectedCustomer(null)
            setIsEditingCustomer(false)

            // Clear các trường thông tin khác
            setValue('fullName', '')
            setValue('contactPerson', '')
            setValue('address', '')
            setValue('personalTaxCode' as any, '')
            setValue('email', '')
            setValue('companyName', '')
            setValue('companyTaxCode', '')
            setValue('companyEmail', '')
            setValue('companyAddress', '')
            setValue('typeId', 0)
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
                // error handling
            }
        }, 500)
    }

    /**
     * Khi người dùng chọn một khách hàng từ danh sách gợi ý
     * Tự động đổ dữ liệu vào các trường trong form
     */
    const handleSelectCustomer = (customer: any) => {
        setSelectedCustomer(customer)
        setIsEditingCustomer(false)
        clearErrors() // Xóa toàn bộ lỗi validate cũ

        const fullName = [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim()

        // Cập nhật giá trị vào form sử dụng react-hook-form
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
        setValue('typeId', customer.typeId || 0)

        setValue('cusIntermediaryContactPerson', customer.cusIntermediaryContactPerson || '')
        setValue('cusIntermediaryTelContact', customer.cusIntermediaryTelContact || '')

        setShowCustomerResults(false)
        toastSuccess({
            keyLang: 'Đã chọn khách hàng'
        })
    }

    /**
     * Chuẩn bị dữ liệu để hiển thị màn hình xác nhận báo giá
     * Gom nhóm thông tin khách hàng và danh sách dịch vụ đã chọn
     */
    const handlePreSave = useCallback(
        (data: any) => {
            // Chuẩn bị chi tiết dịch vụ cho payload
            const serviceDetails = selectedServices.map((s) => ({
                serviceId: s.id,
                qdPrice: s.servPrice,
                qdContractorName: s.qdContractorName ?? '',
                qdContractorPrice: s.qdContractorPrice ?? 0,
                quantity: s.quantity ?? 1 // Default 1
            }))

            const payload: any = {
                customerId: selectedCustomer?.id || 0,
                quotationDate: Math.floor(Date.now() / 1000),
                quotationDiscountTotal: discount,
                quotationTotal: totalPrice,
                emplId: data.emplId || info?.id || 0,
                emplCreatedId: info?.employeeId || 0,
                serviceQuotationDetailRequest: serviceDetails
            }

            // Nếu là khách hàng mới hoàn toàn
            if (!selectedCustomer) {
                payload.customerId = 0

                // Xử lý fullName để tách thành firstName và lastName
                const trimmed = (data.fullName || '').trim().replace(/\s+/g, ' ')
                const parts = trimmed.split(' ')
                const firstName = parts[0] || ''
                const lastName = parts.slice(1).join(' ') || ''

                // Tạo customerCatalogRequest với đầy đủ các trường, các trường không nhập thì gửi rỗng
                payload.customerCatalogRequest = {
                    companyCode: data.companyCode ?? '',
                    companyName: data.companyName ?? '',
                    companyTaxCode: data.companyTaxCode ?? '',
                    companyTel: data.companyTel ?? '',
                    companyEmail: data.companyEmail ?? '',
                    companyWebsite: data.companyWebsite ?? '',
                    companyAccountNumber: data.companyAccountNumber ?? '',
                    taxCode: data.personalTaxCode ?? '',
                    contactFax: data.contactFax ?? '',
                    firstName: firstName,
                    lastName: lastName,
                    contactPerson: data.contactPerson ?? '',
                    telContact: data.telContact ?? '',
                    address: data.address ?? '',
                    email: data.email ?? '',
                    gender: data.gender === 1 ? true : data.gender === 0 ? false : true,
                    isActived: data.isActived ?? 1,
                    birthday: data.birthday ?? 0,
                    wardId: data.wardId ?? null
                }
            }

            setConfirmData(payload)
            setShowConfirm(true) // Mở modal xác nhận
        },
        [selectedServices, selectedCustomer, discount, totalPrice]
    )

    const updateQuotationMutation = useMutation({
        mutationFn: (body: { id: number; data: any }) => quotationApi.update(body.id, body.data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
            queryClient.removeQueries({
                queryKey: ['detail-quotation']
            })
            queryClient.removeQueries({
                queryKey: ['customer-detail']
            })
            toastSuccess({
                keyLang: 'Cập nhật báo giá thành công'
            })
        }
    })

    const approveQuotationMutation = useMutation({
        mutationFn: (id: number) => quotationApi.approvedSampleQuotation(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })
            // toastSuccess({
            //     keyLang: 'Duyệt báo giá thành công'
            // })
            setShowSuccess(true)
            // setOpen(false)
        },
        onError: () => {
            toastError({
                keyLang: 'Duyệt báo giá thất bại'
            })
        }
    })

    const handleSave = (data: any) => {
        if (isChangePrice) {
            openConfirm({
                title: 'Xác nhận thay đổi',
                description: (
                    <div>
                        <p>
                            Có chỉ tiêu đã thay đổi đơn giá, nếu chỉ tiêu đã được báo giá trước đó có thể ảnh hưởng đến báo giá
                            cũ. Bạn có chắc chắn muốn tiếp tục?
                        </p>
                    </div>
                ),
                actionText: t('Xác nhận'),
                cancelText: t('ERP_DIA_CANCEL_BTN'),
                onConfirm: () => handlePreSave(data)
            })
        } else {
            handlePreSave(data)
        }
    }

    /**
     * Lưu thực tế báo giá sau khi đã xác nhận
     */
    const handleFinalSave = useCallback(async () => {
        if (!confirmData) {
            return
        }

        try {
            await updateQuotationMutation.mutateAsync({
                id: selectedId,
                data: confirmData
            })

            if (saveAction === 'saveAndApprove') {
                approveQuotationMutation.mutate(selectedId)
            } else {
                setOpen(false)
            }
            setShowConfirm(false)
        } catch (error) {
            // handled by mutation error
        }
    }, [setOpen, confirmData, saveAction, selectedId])

    /**
     * Xóa một dịch vụ khỏi danh sách đã chọn và tính lại tổng tiền
     */
    const handleRemoveService = useCallback(
        (serviceId: number) => {
            const newSelected = selectedServices.filter((s) => s.id !== serviceId)
            const newTotal = newSelected.reduce((sum, s) => sum + (Number(s.servPrice) || 0) * (Number(s.quantity) || 1), 0)

            setSelectedServices(newSelected)
            setTotalPrice(newTotal)
            setTotalSelected(newSelected.length)

            // Cập nhật đồng thời dữ liệu trong modal xác nhận (nếu đang hiển thị)
            setConfirmData((prev: any) => {
                if (!prev) return null
                return {
                    ...prev,
                    quotationTotal: newTotal,
                    serviceQuotationDetailRequest: newSelected.map(() => ({
                        spdetailId: Math.floor(Math.random() * 5) + 1,
                        quantity: 1
                    }))
                }
            })
        },
        [selectedServices]
    )

    const handleSelectionChange = useCallback(
        (selected: CusServiceCatalogResType[], total: number, selectedTree: CusServiceCatalogResType[]) => {
            if (!open) return

            setTotalPrice(total)
            setTotalSelected(selected.length)
            setSelectedServicesTree(selectedTree)

            setSelectedServices((prev) => {
                // Tạo signature bao gồm cả ID và Giá để so sánh
                const getSignature = (items: CusServiceCatalogResType[]) =>
                    items
                        .map(
                            (s) =>
                                `${s.id}-${s.servPrice}-${s.quantity || 1}-${s.qdContractorName || ''}-${s.qdContractorPrice || 0
                                }`
                        )
                        .sort()
                        .join('|')

                const prevSig = getSignature(prev)
                const nextSig = getSignature(selected)

                // Nếu cả ID và Giá không đổi thì mới giữ nguyên state cũ
                if (prevSig === nextSig) return prev

                // Nếu có bất kỳ sự thay đổi nào về giá hoặc ID, cập nhật ngay
                return selected as any
            })
        },
        [open]
    )

    const quotationMap = useMemo(() => {
        const map = new Map<number, any>()
        detailQuotation?.serviceQuotationDetail?.forEach((d: any) => {
            map.set(d.serviceId, d)
        })
        return map
    }, [detailQuotation])

    // Hỗ trợ phím tắt Enter và Tab để di chuyển giữa các trường
    useEnterAsTab(formRef, {
        isActived: !showConfirm,
        onActionShortcut: () => setOpen(false),
        onSubmitShortcut: () => {
            setSaveAction('save')
            form.handleSubmit(handleSave)()
        },
        additionalShortcuts: [
            {
                key: 'F8',
                action: () => {
                    if (detailQuotation?.isActived === 0) {
                        setSaveAction('saveAndApprove')
                        form.handleSubmit(handleSave)()
                    }
                }
            }
        ]
    })

    const [activeTab, setActiveTab] = useState<MobileTab>('customer')

    const customerInfoRef = useRef<HTMLDivElement | null>(null)
    const detailRef = useRef<HTMLDivElement | null>(null)

    const scrollToDetail = () => {
        setActiveTab('detail')
        detailRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })
    }

    const scrollToCustomerInfo = () => {
        setActiveTab('customer')
        customerInfoRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })
    }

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
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent
                className={`h-[96vh] gap-0 rounded flex flex-col p-0 ${!isView ? '[&>button.absolute.right-4.top-4]:hidden' : ''
                    }`}
                style={{ width: '95vw' }}
            >
                <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                    <CustomDialogTitle>{isView ? t('Chi tiết báo giá') : t('Chỉnh sửa báo giá')}</CustomDialogTitle>
                    <div className='hidden md:flex items-center gap-2 mx-auto'>
                        {!isView && (
                            <>
                                <CustomLabel className='whitespace-nowrap text-sm font-medium'>Người lập báo giá</CustomLabel>
                                <EmployeeCombobox
                                    value={form.watch('emplId') as any}
                                    onChange={(value) => form.setValue('emplId', value)}
                                    options={employeeOptions ?? []}
                                    onSearchChange={setEmployeeSearch}
                                    placeholder='Chọn nhân viên lập báo giá'
                                    searchPlaceholder='Tìm theo tên hoặc mã NV...'
                                    className='w-[250px]'
                                    isLoading={isEmployeeFetching}
                                />
                            </>
                        )}
                        {isView && (
                            <>
                                {['Báo giá', 'Nhận mẫu khách hàng', 'Chuyển mẫu phòng thí nghiệm', 'Trả kêt quả'].map(
                                    (step, index) => (
                                        <div key={index} className='flex items-center gap-2'>
                                            <div
                                                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${index === 0
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                                                        : 'text-gray-400'
                                                    }`}
                                            >
                                                <span
                                                    className={`flex items-center justify-center w-5 h-5 rounded-full text-xs ${index === 0 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
                                                        }`}
                                                >
                                                    {index + 1}
                                                </span>
                                                {step}
                                            </div>
                                            {index < 3 && <ArrowBigRight className='w-4 h-4 text-gray-400' />}
                                        </div>
                                    )
                                )}
                            </>
                        )}
                    </div>

                    {!isView && (
                        <div className='hidden md:block'>
                            <ButtonsActionForm
                                onCancel={() => setOpen(false)}
                                isSaving={createEmployeeMutation.isPending || updateCustomerMutation.isPending}
                                saveFormId='add-customer-form'
                                onSubmit={() => setSaveAction('save')}
                                buttons={
                                    detailQuotation?.isActived === 0
                                        ? [
                                            {
                                                label: 'Lưu và duyệt',
                                                type: 'button',
                                                color: 'success',
                                                shortcut: 'F8',
                                                onClick: () => {
                                                    setSaveAction('saveAndApprove')
                                                    form.handleSubmit(handleSave)()
                                                }
                                            }
                                        ]
                                        : []
                                }
                            />
                        </div>
                    )}
                </CustomDialogHeader>

                <div className='md:hidden sticky top-14 z-20 bg-white border-b'>
                    <div className='grid grid-cols-2 gap-3 px-4 py-2'>
                        <Button
                            size='sm'
                            className='rounded! h-8'
                            variant={activeTab === 'customer' ? 'default' : 'outline'}
                            onClick={scrollToCustomerInfo}
                        >
                            Thông tin KH
                        </Button>
                        <Button
                            size='sm'
                            variant={activeTab === 'detail' ? 'default' : 'outline'}
                            className='rounded! h-8'
                            onClick={scrollToDetail}
                        >
                            Chi tiết chỉ tiêu
                        </Button>
                    </div>
                </div>

                <div className='flex-1 overflow-hidden  bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                    <FormProvider {...form}>
                        <form
                            className='rounded h-full'
                            id='add-customer-form'
                            onSubmit={form.handleSubmit(handleSave)}
                            ref={formRef}
                        >
                            <div className='flex flex-col md:flex-row gap-4 h-full overflow-y-scroll md:overflow-hidden'>
                                {/* Left Side: Customer & Billing Info (40%) */}
                                <div
                                    ref={customerInfoRef}
                                    className='w-full md:w-[30%] bg-white rounded py-3 px-4 md:h-full md:overflow-y-auto'
                                >
                                    <div className='flex flex-col gap-3'>
                                        {/* Customer Information Section */}
                                        <div className='border-b border-gray-200 pb-6'>
                                            <div className='flex items-center justify-between mb-3'>
                                                <h2 className='text-[15px] font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                                                    <UserIcon className='w-4 h-4' />
                                                    <span>Thông tin khách hàng</span>
                                                </h2>
                                                {!isView && (
                                                    <div className='flex gap-2'>
                                                        {isEditingCustomer || !selectedCustomer ? null : (
                                                            <button
                                                                type='button'
                                                                onClick={() => setIsEditingCustomer(true)}
                                                                className='text-[10px] px-2 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded border border-blue-200 font-medium transition-colors'
                                                            >
                                                                Chỉnh sửa
                                                            </button>
                                                        )}
                                                        {isEditingCustomer && selectedCustomer && (
                                                            <div className='flex gap-2'>
                                                                <button
                                                                    type='button'
                                                                    onClick={handleUpdateCustomer}
                                                                    className='text-[10px] px-2 py-1 bg-green-50 text-green-600 hover:bg-green-100 rounded border border-green-200 font-medium transition-colors'
                                                                >
                                                                    Lưu
                                                                </button>
                                                                <button
                                                                    type='button'
                                                                    onClick={() => {
                                                                        setIsEditingCustomer(false)
                                                                        // Reset form to initial customer data
                                                                        if (selectedCustomer) {
                                                                            const fullName = [
                                                                                selectedCustomer.firstName,
                                                                                selectedCustomer.lastName
                                                                            ]
                                                                                .filter(Boolean)
                                                                                .join(' ')
                                                                                .trim()
                                                                            form.setValue(
                                                                                'telContact',
                                                                                selectedCustomer.telContact || ''
                                                                            )
                                                                            form.setValue('fullName', fullName)
                                                                            form.setValue(
                                                                                'contactPerson',
                                                                                selectedCustomer.contactPerson || ''
                                                                            )
                                                                            form.setValue(
                                                                                'address',
                                                                                selectedCustomer.address || ''
                                                                            )
                                                                            form.setValue(
                                                                                'taxCode',
                                                                                selectedCustomer.taxCode || ''
                                                                            )
                                                                            form.setValue('email', selectedCustomer.email || '')
                                                                        }
                                                                    }}
                                                                    className='text-[10px] px-2 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-200 font-medium transition-colors'
                                                                >
                                                                    Hủy
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className='flex flex-col gap-3'>
                                                <div className='flex gap-3 items-start z-20 relative'>
                                                    <CustomLabel required className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_PHONE' />
                                                    </CustomLabel>
                                                    <div className='w-full relative'>
                                                        <Input
                                                            disabled={isView}
                                                            placeholder={t('ERP_CR_CUS_FORM_PHONE_INPUT')}
                                                            className={`placeholder:text-sm rounded h-8 ${errors.telContact ? 'border-destructive' : ''
                                                                }`}
                                                            {...register('telContact')}
                                                            onChange={(e) => {
                                                                const value = e.target.value
                                                                setValue('telContact', value, { shouldValidate: true })
                                                                handlePhoneChange(e)
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (
                                                                    e.key === 'Enter' &&
                                                                    customers.length > 0 &&
                                                                    showCustomerResults
                                                                ) {
                                                                    e.preventDefault()
                                                                    handleSelectCustomer(customers[0])
                                                                }
                                                            }}
                                                            autoComplete='off'
                                                        />
                                                        {errors.telContact && (
                                                            <p className='text-destructive text-xs mt-1'>
                                                                {errors.telContact.message as string}
                                                            </p>
                                                        )}

                                                        {/* Dropdown Results */}
                                                        {showCustomerResults && customers.length > 0 && (
                                                            <div className='absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto'>
                                                                {customers.map((customer) => (
                                                                    <div
                                                                        key={customer.id}
                                                                        className='p-2 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-0'
                                                                        onClick={() => handleSelectCustomer(customer)}
                                                                    >
                                                                        <div className='font-medium'>
                                                                            {customer.firstName} {customer.lastName}
                                                                        </div>
                                                                        <div className='text-xs text-gray-500'>
                                                                            {customer.telContact}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_FULLNAME' />
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder={t('ERP_CR_CUS_FORM_FULLNAME_INPUT')}
                                                        name='fullName'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel required className='whitespace-nowrap w-[100px]'>
                                                        Người liên hệ
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder='Nhập tên người liên hệ'
                                                        name='contactPerson'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>Người LHTG</CustomLabel>
                                                    <CustomInput
                                                        placeholder='Nhập tên người liên hệ trung gian'
                                                        name='cusIntermediaryContactPerson'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>SDT Người LHTG</CustomLabel>
                                                    <CustomInput
                                                        placeholder='Nhập SĐT người trung gian'
                                                        name='cusIntermediaryTelContact'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_TYPE' />
                                                    </CustomLabel>
                                                    <CustomDropdownInput
                                                        control={form.control}
                                                        name='typeId'
                                                        placeholder={t('ERP_CR_CUS_FORM_TYPE_SELECT')}
                                                        options={typeDataOptions ?? []}
                                                        errors={errors}
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='Địa chỉ' />
                                                    </CustomLabel>
                                                    <CustomTextarea
                                                        name='address'
                                                        register={register}
                                                        errors={errors}
                                                        placeholder={t('Nhập địa chỉ')}
                                                        className='h-[83px]'
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_TAX_CODE' />
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder={t('ERP_CR_CUS_FORM_TAX_CODE_INPUT')}
                                                        name='taxCode'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_EMAIL' />
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder={t('ERP_CR_CUS_FORM_EMAIL_INPUT')}
                                                        name='email'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Billing Information Section */}
                                        <div className='pb-10'>
                                            <div className='mb-4'>
                                                <h2 className='text-[15px] font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3'>
                                                    <ReceiptText className='w-4 h-4' />
                                                    <span>Thông tin xuất hóa đơn</span>
                                                </h2>

                                                {/* Radio buttons for billing type */}
                                                <div className='flex items-center gap-6 ml-7'>
                                                    <label
                                                        className={`flex items-center gap-2 ${isView ? 'cursor-default' : 'cursor-pointer'
                                                            }`}
                                                    >
                                                        <input
                                                            type='radio'
                                                            name='billingType'
                                                            value='same'
                                                            checked={billingType === 'same'}
                                                            disabled={isView}
                                                            onChange={() => {
                                                                setBillingType('same')
                                                                setIsBillingExpanded(false)
                                                                // Copy customer info to billing fields
                                                                const fullName = form.getValues('fullName')
                                                                const address = form.getValues('address')
                                                                // Try to get taxCode, if not found try personalTaxCode (workaround for potential inconsistency)
                                                                const taxCode =
                                                                    form.getValues('taxCode') ||
                                                                    form.getValues('personalTaxCode' as any)
                                                                const email = form.getValues('email')

                                                                setValue('companyName', fullName)
                                                                setValue('companyAddress', address)
                                                                setValue('companyTaxCode', taxCode)
                                                                setValue('companyEmail', email)
                                                            }}
                                                            className='w-4 h-4 text-primary'
                                                        />
                                                        <span className='text-sm text-gray-700'>Như trên</span>
                                                    </label>

                                                    <label
                                                        className={`flex items-center gap-2 ${isView ? 'cursor-default' : 'cursor-pointer'
                                                            }`}
                                                    >
                                                        <input
                                                            type='radio'
                                                            name='billingType'
                                                            value='different'
                                                            checked={billingType === 'different'}
                                                            disabled={isView}
                                                            onChange={() => {
                                                                setBillingType('different')
                                                                setIsBillingExpanded(true)
                                                            }}
                                                            className='w-4 h-4 text-primary'
                                                        />
                                                        <span className='text-sm text-gray-700'>Thông tin khác</span>
                                                    </label>
                                                </div>
                                            </div>

                                            {billingType === 'different' && isBillingExpanded && (
                                                <div className='flex flex-col gap-3'>
                                                    <div className='flex gap-3 items-start'>
                                                        <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                            <LangText langKey='ERP_CR_CUS_FORM_COMPANY_NAME' />
                                                        </CustomLabel>
                                                        <CustomInput
                                                            placeholder={t('ERP_CR_CUS_FORM_COMPANY_NAME_INPUT')}
                                                            name='companyName'
                                                            register={register}
                                                            errors={errors}
                                                            disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                        />
                                                    </div>

                                                    <div className='flex gap-3 items-start'>
                                                        <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                            <LangText langKey='Địa chỉ' />
                                                        </CustomLabel>
                                                        <CustomTextarea
                                                            name='companyAddress'
                                                            register={register}
                                                            errors={errors}
                                                            placeholder={t('Nhập địa chỉ')}
                                                            className='h-[83px]'
                                                            disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                        />
                                                    </div>

                                                    <div className='flex gap-3 items-start'>
                                                        <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                            <LangText langKey='ERP_CR_CUS_FORM_TAX_CODE' />
                                                        </CustomLabel>
                                                        <CustomInput
                                                            placeholder={t('Nhập mã số thuế')}
                                                            name='companyTaxCode'
                                                            register={register}
                                                            errors={errors}
                                                            disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                        />
                                                    </div>

                                                    <div className='flex gap-3 items-start'>
                                                        <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                            <LangText langKey='ERP_CR_CUS_FORM_EMAIL' />
                                                        </CustomLabel>
                                                        <CustomInput
                                                            placeholder={t('ERP_CR_CUS_FORM_EMAIL_INPUT')}
                                                            name='companyEmail'
                                                            register={register}
                                                            errors={errors}
                                                            disabled={(!!selectedCustomer && !isEditingCustomer) || isView}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Quote Details Placeholder (60%) */}
                                <div
                                    ref={detailRef}
                                    className='w-full md:w-[70%] bg-white rounded md:h-full flex flex-col overflow-hidden shrink-0'
                                >
                                    <div className='flex flex-col md:flex-row md:items-center justify-between px-3 py-1.5 shrink-0 gap-2'>
                                        <h2 className='font-semibold text-gray-700 dark:text-gray-300 shrink-0 flex items-center text-[15px]'>
                                            <FlaskRound className='w-5 h-5 mr-2' />
                                            Danh sách chỉ tiêu
                                        </h2>
                                        <div className='flex items-center gap-2 flex-1 justify-end min-w-0'>
                                            <CustomFilterDropdown
                                                value={selectedCategory}
                                                onChange={setSelectedCategory}
                                                options={serviceTypeOptions ?? []}
                                                className='w-[150px] h-8'
                                                triggerClassName='bg-white h-8'
                                                placeholder='Danh mục'
                                            />
                                            <div className='relative w-full max-w-[300px]'>
                                                <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                                <Input
                                                    placeholder={t('Tìm kiếm chỉ tiêu')}
                                                    className='pl-9 bg-white h-8 rounded'
                                                    value={serviceSearch}
                                                    onChange={(e) => setServiceSearch(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className='flex items-center justify-between bg-[#F9F9F9] border-t border-gray-200 border-b px-5'>
                                        <p className='text-foreground h-8 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm font-semibold'>
                                            Nhóm chỉ tiêu / chỉ tiêu
                                        </p>
                                        <div className='flex items-center gap-3'>
                                            <p className='text-foreground h-8 hidden md:flex px-2 text-left align-middle whitespace-nowrap items-center justify-end text-sm w-[90px] font-semibold'>
                                                Số lượng
                                            </p>
                                            <p className='text-foreground h-8 hidden md:flex px-2 text-left align-middle whitespace-nowrap items-center justify-end text-sm w-[100px] font-semibold'>
                                                Đơn giá
                                            </p>
                                            <p className='text-foreground h-8 hidden md:flex text-left align-middle whitespace-nowrap items-center text-sm w-[130px] font-semibold'>
                                                Tên nhà thầu
                                            </p>
                                            <p className='text-foreground h-8 hidden md:flex px-2 text-left align-middle whitespace-nowrap items-center justify-end text-sm w-[100px] font-semibold'>
                                                Giá thầu
                                            </p>
                                        </div>
                                    </div>
                                    <div className='flex-1 overflow-y-auto overflow-x-hidden pr-5'>
                                        <ServiceSelectionUpdate
                                            view={isView}
                                            category={selectedCategory}
                                            search={debouncedServiceSearch}
                                            onSelectionChange={handleSelectionChange}
                                            selectedIds={selectedServiceIds}
                                            quotationMap={quotationMap}
                                            onChangePrice={setIsChangePrice}
                                        />
                                    </div>
                                    <div className='px-5 py-1.5 border-t bg-gray-50 items-center justify-between gap-6 shrink-0 hidden md:flex'>
                                        {/* Left: Service count */}
                                        <div className='text-sm text-gray-500'>
                                            Đã chọn: <strong className='text-gray-900'>{totalSelected}</strong> chỉ tiêu
                                        </div>

                                        {/* Right: Price Summary */}
                                        <div className='flex items-center gap-8 text-sm'>
                                            <div className='flex items-center gap-2'>
                                                <span className='text-gray-600'>Tổng cộng:</span>
                                                <span className='font-semibold text-gray-900 min-w-[100px] text-right'>
                                                    {totalPrice.toLocaleString('vi-VN')}
                                                </span>
                                            </div>

                                            <div className='flex items-center gap-2'>
                                                <span className='text-gray-600'>Giảm giá:</span>
                                                <input
                                                    disabled={isView}
                                                    className='w-[100px] text-right text-sm border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                                    placeholder='0'
                                                    value={discount === 0 ? '' : discount.toLocaleString('vi-VN')}
                                                    onChange={(e) => {
                                                        const val = e.target.value.replace(/\D/g, '')
                                                        setDiscount(val ? parseInt(val) : 0)
                                                    }}
                                                />
                                            </div>

                                            <div className='flex items-center gap-2 pl-6 border-l-2 border-gray-300'>
                                                <span className='font-semibold text-gray-700'>Thanh toán:</span>
                                                <span className='font-bold text-xl text-blue-600 min-w-[120px] text-right'>
                                                    {(totalPrice - discount).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </FormProvider>
                </div>

                {/* USE IN MOBILE */}
                <QuotationFooter
                    onSaveAndAprroved={
                        detailQuotation?.isActived === 0
                            ? () => {
                                setSaveAction('saveAndApprove')
                                form.handleSubmit(handleSave)()
                            }
                            : undefined
                    }
                    setDiscount={setDiscount}
                    discount={discount}
                    totalPrice={totalPrice - discount}
                    totalSelected={totalSelected}
                    saveFormId={'add-customer-form'}
                    onBack={() => setOpen(false)}
                    isSaving={createEmployeeMutation.isPending || updateCustomerMutation.isPending}
                />
            </CustomDialogContent>

            {/* Modal xác nhận báo giá */}
            {confirmData && (
                <QuotationConfirmation
                    open={showConfirm}
                    onOpenChange={setShowConfirm}
                    customerInfo={confirmData.customerCatalogRequest || selectedCustomer}
                    services={selectedServices}
                    servicesTree={selectedServicesTree}
                    discount={discount}
                    totalPrice={totalPrice}
                    onConfirm={handleFinalSave}
                    onRemoveService={handleRemoveService}
                    onDiscountChange={setDiscount}
                    confirmLabel={saveAction === 'saveAndApprove' ? 'Lưu và duyệt' : 'Xác nhận lưu'}
                    confirmColor={saveAction === 'saveAndApprove' ? 'success' : 'primary'}
                />
            )}
        </CustomDialog>
    )
}
