import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
// import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, Loader2, Plus, ReceiptText, Trash2, UserIcon, ClipboardList, Check } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '~/shadcn/dropdown-menu'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'

import { toast } from 'sonner'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'

import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { customerCatalogApi } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.api'
import { customerSchema, type CustomerCatalogFormType } from '~/features/customers/cr-customer-catalog/cr-customer-catalog.schema'
import { customerServiceTypeApi } from '~/features/customers/defines/cr-service-type/cr-service-type.api'

import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useTrans } from '~/hooks/use-trans'

import { CustomDialog, CustomDialogContent, CustomDialogHeader, CustomDialogTitle } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import LangText from '~/components/lang-text'

import { Input } from '~/shadcn/input'
import { QuotationConfirmation, type GroupFinancialDetails } from './quotation-confirmation'

interface QuotationAddProps {
    open: boolean
    setOpen: (open: boolean) => void
    id?: number
}

import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { queryClient } from '~/config/query-client.config'
import { customerTypeApi } from '~/features/customers/defines/cr-define-type/cr-define-type.api'
import type { CusServiceCatalogResType } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.type'
import { Button } from '~/shadcn/button'
import { useDialogConfirmStore } from '~/stores/dialog-confirm.store'
import { quotationApi } from '../quotation.api'
import { QuotationFooter } from './footer-form'
import { SampleSearchSelection, type Sample, type SampleSearchSelectionHandle } from './sample-search-selection'
import { AddCustomService } from './add-custom-service'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import { samplePurposeData } from './sample-purpose-data'

export default function QuotationAdd({ open, setOpen, id }: QuotationAddProps) {
    const t = useTrans()
    const { openConfirm } = useDialogConfirmStore()
    const [isChangePrice, setIsChangePrice] = useState(false)

    // Khởi tạo React Hook Form với schema validation cho thông tin khách hàng
    const form = useForm({
        resolver: zodResolver(customerSchema()),
        mode: 'onChange'
    })
    // const navigate = useNavigate()
    const { info } = useAuthStore() // Thông tin người dùng hiện tại
    const formRef = useRef<HTMLFormElement>(null)
    const analysisSelectionRef = useRef<SampleSearchSelectionHandle>(null)
    const customServiceRef = useRef<any>(null)
    // const serviceTypeRef = useRef<HTMLButtonElement>(null)
    // const creatorRef = useRef<HTMLButtonElement>(null)

    const [classificationOpen, setClassificationOpen] = useState(false)
    const [creatorOpen, setCreatorOpen] = useState(false)
    const [purposeOpen, setPurposeOpen] = useState(false)
    const [selectedPurposeName, setSelectedPurposeName] = useState<string | undefined>(samplePurposeData[0].name)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F2') {
                e.preventDefault()
                // serviceTypeRef.current?.click()
                setClassificationOpen(true)
                setCreatorOpen(false)
            }
            if (e.key === 'F3') {
                e.preventDefault()
                setCreatorOpen(true)
                setClassificationOpen(false)
            }
            if (e.shiftKey && e.key === 'F4') {
                e.preventDefault()
                analysisSelectionRef.current?.handleAddSection()
            }
            if (e.shiftKey && e.key === 'F5') {
                e.preventDefault()
                if (!showOtherCosts) {
                    setShowOtherCosts(true)
                    analysisSelectionRef.current?.collapseAll()
                }
            }
            if (e.shiftKey && e.key === 'F6') {
                e.preventDefault()
                setShowAddCustomServiceForm((prev) => !prev)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    useEffect(() => {
        console.log('errors', form.formState.errors)
    }, [form.formState.errors])

    // Quản lý trạng thái giao diện UI
    const [isBillingExpanded, setIsBillingExpanded] = useState(false) // Mở rộng/thu gọn thông tin hóa đơn
    const [billingType, setBillingType] = useState<'same' | 'different'>('same') // Loại thông tin xuất hóa đơn
    // const [selectedCategory, setSelectedCategory] = useState<string | number | boolean>() // Lọc theo phân loại dịch vụ (not needed for sample search)

    // Quản lý dữ liệu tìm kiếm khách hàng
    const [customers, setCustomers] = useState<any[]>([]) // Danh sách khách hàng gợi ý
    const [showCustomerResults, setShowCustomerResults] = useState(false) // Hiển thị dropdown gợi ý
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Service search is now handled within SampleSearchSelection component
    // const [serviceSearch, setServiceSearch] = useState('')
    // const [debouncedServiceSearch, setDebouncedServiceSearch] = useState('')

    // Quản lý trạng thái lựa chọn dịch vụ và báo giá
    const [analysisData, setAnalysisData] = useState<{ selected: CusServiceCatalogResType[]; total: number; samples: Sample[] }>({
        selected: [],
        total: 0,
        samples: []
    })
    const [otherData, setOtherData] = useState<{ selected: CusServiceCatalogResType[]; total: number; samples: Sample[] }>({
        selected: [],
        total: 0,
        samples: []
    })

    // Store IDs for update
    const [analysisGroupId, setAnalysisGroupId] = useState<number>(0)
    const [otherGroupId, setOtherGroupId] = useState<number>(0)

    const [initialAnalysisSamples, setInitialAnalysisSamples] = useState<Sample[]>([])
    const [initialOtherSamples, setInitialOtherSamples] = useState<Sample[]>([])

    // Computed
    const totalPrice = analysisData.total + otherData.total
    const totalSelected = analysisData.selected.length + otherData.selected.length
    const selectedServices = useMemo(
        () => [...analysisData.selected, ...otherData.selected],
        [analysisData.selected, otherData.selected]
    )
    const selectedServicesTree = selectedServices
    const samples = useMemo(() => [...analysisData.samples, ...otherData.samples], [analysisData.samples, otherData.samples])
    const [showConfirm, setShowConfirm] = useState(false) // Trạng thái hiển thị dialog xác nhận cuối cùng
    const [confirmData, setConfirmData] = useState<any>(null) // Dữ liệu payload chuẩn bị lưu
    const [discount, setDiscount] = useState<number>(0) // Số tiền giảm giá
    const [quotationPublicationCost, setQuotationPublicationCost] = useState<number>(0) // Chi phí công bố
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null) // Khách hàng đã chọn từ hệ thống
    const [isEditingCustomer, setIsEditingCustomer] = useState(false) // Trạng thái đang chỉnh sửa thông tin khách hàng

    // Grouping & Tax
    const [taxType, setTaxType] = useState<string>('1')
    const [isGrouped, setIsGrouped] = useState(false)
    const [groupName, setGroupName] = useState('A. CHI PHÍ PHÂN TÍCH')
    const [isAnalysisExpanded, setIsAnalysisExpanded] = useState(true)

    // Group B state
    const [showOtherCosts, setShowOtherCosts] = useState(false)
    const [showAddCustomServiceForm, setShowAddCustomServiceForm] = useState(false)
    const [customServiceTypeId, setCustomServiceTypeId] = useState<string>('9')
    const [groupNameOther, setGroupNameOther] = useState('B. CHI PHÍ KHÁC')
    const [isOtherExpanded, setIsOtherExpanded] = useState(true)
    const [taxTypeOther, setTaxTypeOther] = useState('2')

    // Validation State
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
    const clearValidationError = useCallback((sectionId: string) => {
        setValidationErrors((prev) => {
            const next = { ...prev }
            delete next[sectionId]
            return next
        })
    }, [])

    // Group Financial Details State
    const [groupAFinancials, setGroupAFinancials] = useState<GroupFinancialDetails | undefined>()
    const [groupBFinancials, setGroupBFinancials] = useState<GroupFinancialDetails | null>(null)

    const taxOptions = [
        { id: 1, name: 'VAT 5%' },
        { id: 2, name: 'VAT 8%' }
    ]

    const [servTypeId, setServTypeId] = useState<string | undefined>() // Global Service Type

    // Service type filtering
    const { data: serviceTypeOptionsData } = useQuery({
        queryKey: ['service-catalog-type'],
        queryFn: () =>
            customerServiceTypeApi.getAll({
                isActived: 1
            })
    })

    const serviceTypeOptions = useMemo(() => {
        if (!serviceTypeOptionsData) return []
        return serviceTypeOptionsData
            .filter((item) => item.id !== 9) // Exclude 'CHI PHÍ KHÁC' from main dropdown
            .map((item) => ({ id: item.id, name: item.stName }))
    }, [serviceTypeOptionsData])

    // Creator selection
    const [creatorId, setCreatorId] = useState<string | number | undefined>(info?.id)

    // Fetch Details for Edit
    const { data: detailData, isLoading: isLoadingDetail } = useQuery({
        queryKey: ['quotation-detail-v2', id],
        queryFn: () => quotationApi.getDetailV2(id!),
        enabled: !!id && open
    })
    const { data: employeesData } = useQuery({
        queryKey: ['employees-for-verify', info?.companyId],
        queryFn: () =>
            employeeApi.getAll({
                companyId: Number(info?.companyId),
                isActived: 1,
                pageNumber: 1,
                pageSize: 1000
            }),
        enabled: !!info?.companyId
    })

    const [uniqueKey, setUniqueKey] = useState(0)

    useEffect(() => {
        if (open && !id) {
            // Reset form for Create Mode
            form.reset({
                companyName: '',
                companyAddress: '',
                taxCode: '',
                companyTel: '',
                companyEmail: '',
                companyWebsite: '',
                companyAccountNumber: '',
                contactPerson: '',
                telContact: '',
                address: '',
                email: '',
                gender: 1, // Default Male
                isActived: 1
            })
            setSelectedCustomer(null)
            setIsEditingCustomer(false)
            setServTypeId(undefined)
            setAnalysisData({ selected: [], total: 0, samples: [] })
            setOtherData({ selected: [], total: 0, samples: [] })
            setDiscount(0)
            setQuotationPublicationCost(0)
            setInitialAnalysisSamples([])
            setInitialOtherSamples([])
            setShowOtherCosts(false)
            setGroupAFinancials(undefined)
            setGroupBFinancials(null)
            setCreatorId(info?.id)
            setGroupName('A. CHI PHÍ PHÂN TÍCH')
            setGroupNameOther('B. CHI PHÍ KHÁC')
            setSelectedPurposeName(samplePurposeData[0].name)

            // Force remount of child components
            setUniqueKey((prev) => prev + 1)
        }
    }, [open, id, form, info?.id])

    useEffect(() => {
        if (detailData) {
            const data = detailData
            console.log('data', data)

            // 1. Set Service Type FIRST (important for loading services tree)
            if (data.servTypeId) {
                setServTypeId(data.servTypeId.toString())
            }

            // 2. Set Customer
            const cus = data.customerCatalog
            if (cus) {
                handleSelectCustomer(cus)
                setSelectedCustomer({ ...cus, id: cus.id })
                setValue('cusIntermediaryContactPerson', cus.cusIntermediaryContactPerson || '')
                setValue('cusIntermediaryTelContact', cus.cusIntermediaryTelContact || '')
            }

            // 3. Set Global Fields
            setDiscount(data.quotationDiscountTotal || 0)
            setQuotationPublicationCost(data.quotationPublicationCost || 0)

            if (data.employeeCreated) {
                setCreatorId(data.employeeCreated.id)
            }

            // 4. Map Groups and Services
            const groups = data.serviceQuotationTaxGroupsDTO || []

            // Reset initial samples
            setInitialAnalysisSamples([])
            setInitialOtherSamples([])

            console.log('groups', groups)

            groups.forEach((group: any) => {
                // Map each sampleDetail to a Sample object
                const groupSamples: Sample[] = group.sampleDetails.map((detail: any) => {
                    // Map services from serviceQuotationDetail
                    const mappedServices = detail.serviceQuotationDetail.map((sqd: any) => {
                        let effectivePrice = Number(sqd.qdPrice) || 0
                        if (sqd.isUrgentTest) effectivePrice = effectivePrice * 2
                        else if (sqd.isFastTest) effectivePrice = effectivePrice * 1.5

                        return {
                            ...sqd.servicesCatalog, // Spread catalog info (servName, servCode, etc.)
                            id: sqd.serviceId, // Use serviceId as the primary ID
                            servPrice: effectivePrice, // Override price with calculated effective price
                            quantity: sqd.quantity || 1,
                            detailId: sqd.id, // Store the detail ID for updates
                            isFastTest: sqd.isFastTest || false,
                            isUrgentTest: sqd.isUrgentTest || false,
                            qdContractorName: sqd.qdContractorName || '',
                            qdContractorPrice: sqd.qdContractorPrice || 0,
                            qdFastTestTotal: sqd.qdFastTestTotal || 0,
                            qdUrgentTestTotal: sqd.qdUrgentTestTotal || 0,
                            servTypeId: sqd.servicesCatalog?.servTypeId || data.servTypeId,
                            // Store COMPLETE original detail for update payload
                            originalDetail: sqd
                        }
                    })

                    console.log('mappedServices', mappedServices)

                    return {
                        id: crypto.randomUUID(),
                        name: detail.sampleNames?.[0]?.sampleName || '',
                        sampleNames: detail.sampleNames?.map((n: any) => n.sampleName) || [],
                        isGrouped: true,
                        originalSampleIds: detail.sampleNames?.map((n: any) => n.id) || [],
                        services: mappedServices
                    }
                })

                // Assign to appropriate group based on groupName
                if (group.groupName && group.groupName.startsWith('A.')) {
                    setGroupName(group.groupName)
                    setAnalysisGroupId(group.id)
                    setTaxType(group.taxId?.toString() || '1')
                    setInitialAnalysisSamples(groupSamples)

                    // Populate financial details for Group A from API
                    setDiscount(group.groupDiscount || 0)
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
                    setGroupNameOther(group.groupName)
                    setOtherGroupId(group.id)
                    setTaxTypeOther(group.taxId?.toString() || '2')
                    setInitialOtherSamples(groupSamples)
                    if (groupSamples.length > 0) {
                        setShowOtherCosts(true)
                    }

                    // Populate financial details for Group B from API

                    console.log('group.subTotalTitle', group.subTotalTitle)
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

            // 5. Set Sample Purpose
            if (data.receiptFileId && data.quotationFileId) {
                const purpose = samplePurposeData.find(
                    (p) => p.receiptFileId === data.receiptFileId && p.quotationFileId === data.quotationFileId
                )
                if (purpose) {
                    setSelectedPurposeName(purpose.name)
                }
            }
        }
    }, [detailData])

    // Employee options from API
    const employeeOptions = useMemo(() => {
        if (!employeesData?.items) return []

        return employeesData.items.map((emp: any) => ({
            id: emp.id,
            name: `${emp.empFirstName || ''} ${emp.empLastName || ''}`.trim()
        }))
    }, [employeesData])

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
            setAnalysisData({ selected: [], total: 0, samples: [] })
            setOtherData({ selected: [], total: 0, samples: [] })
            setDiscount(0)
            setCustomers([])
            setShowCustomerResults(false)
            setSelectedCustomer(null)
            setIsBillingExpanded(false)
            setConfirmData(null)
            // setServiceSearch('')
            // setDebouncedServiceSearch('')
            setIsEditingCustomer(false)

            // Reset Groups
            setAnalysisGroupId(0)
            setOtherGroupId(0)
            setInitialAnalysisSamples([])
            setInitialOtherSamples([])
            setSelectedPurposeName(samplePurposeData[0].name)
        }
    }, [open])

    /**
     * Xử lý gửi form lưu khách hàng mới hoặc cập nhật
     */
    const onSubmit: SubmitHandler<CustomerCatalogFormType> = (data) => {
        // Nếu không nhập tên khách hàng, set default là "Chưa có thông tin"
        const fullNameToUse = data.fullName && data.fullName.trim() !== '' ? data.fullName : 'Chưa có thông tin'
        const trimmed = fullNameToUse.trim().replace(/\s+/g, ' ')
        const parts = trimmed.split(' ')

        const payload = {
            ...data,
            fullName: fullNameToUse, // Cập nhật lại fullName trong payload nếu cần (tuy nhiên api thường dùng firstName/lastName)
            companyImageBase64: data.companyImageBase64,
            firstName: parts[0],
            lastName: parts.slice(1).join(' ') ?? '',
            userId: info?.id,
            // Default gender to true if not set or handled differently,
            // but we aren't collecting gender anymore so we might need a default.
            // Schema default is 1.
            gender: data.gender === 1
        }

        console.log('payload', payload)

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
            setValue('taxCode' as any, '')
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
        setValue('taxCode' as any, customer.taxCode || '')
        setValue('email', customer.email || '')
        setValue('typeId', customer.typeId || 0)

        setValue('companyName', customer.companyName || '')
        setValue('companyTaxCode', customer.companyTaxCode || '')
        setValue('companyEmail', customer.companyEmail || '')
        setValue('companyAddress', customer.companyAddress || '')

        setValue('cusIntermediaryContactPerson', customer.cusIntermediaryContactPerson || '')
        setValue('cusIntermediaryTelContact', customer.cusIntermediaryTelContact || '')

        setShowCustomerResults(false)
    }

    useEffect(() => {
        setIsChangePrice(false)
    }, [open])

    const { data: typeDataOptions } = useQuery({
        queryKey: ['type'],
        queryFn: () =>
            customerTypeApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusTypeName }))]
    })

    /**
     * Chuẩn bị dữ liệu để hiển thị màn hình xác nhận báo giá
     * Gom nhóm thông tin khách hàng và danh sách dịch vụ đã chọn
     */

    const handlePreSave = useCallback(
        (data: any) => {
            // --- VALIDATION START ---
            // Không cần validate servTypeId nữa - cho phép tạo báo giá mà không cần chọn phân loại

            // Validate Analysis Group (if visible/expanded or just always validate if servTypeId exists)
            // Checks if there are ANY sections
            if (analysisData.samples.length === 0) {
                // It's possible to have 0 samples if user just selected servType but didn't add anything.
                // Should we block? The requirement says "tên mẫu bắt buộc nhập ít nhất 1 cái, dịch vụ ít nhất chọn 1"
                // implying that IF we are creating a quotation, it must have content.
                toast.error('Vui lòng thêm ít nhất một mẫu để báo giá!', { description: new Date().toLocaleString() })
                return
            }

            const newErrors: Record<string, string> = {}

            for (const section of analysisData.samples) {
                // Check Sample Names
                const validNames = (section.sampleNames || []).filter((n) => n.trim() !== '')
                if (validNames.length === 0) {
                    newErrors[section.id] = 'Vui lòng nhập tên mẫu!'
                }

                // Check Services
                if ((section.services || []).length === 0) {
                    newErrors[section.id] = `Vui lòng chọn ít nhất một dịch vụ cho mẫu/nhóm mẫu "${validNames.join(', ')}"!`
                }
            }

            // Check Other Costs
            if (showOtherCosts) {
                for (const section of otherData.samples) {
                    if ((section.services || []).length === 0) {
                        newErrors[section.id] = 'Vui lòng chọn ít nhất một dịch vụ cho phần Chi phí khác!'
                    }
                }
            }

            if (Object.keys(newErrors).length > 0) {
                setValidationErrors(newErrors)
                toast.error('Vui lòng nhập đầy đủ thông tin mẫu!', { description: new Date().toLocaleString() })
                return
            }

            // Validate Other Costs Group (if added)
            if (showOtherCosts) {
                for (const section of otherData.samples) {
                    // Other costs might reuse sample structure but maybe stricter or looser rules?
                    // Usually "Chi phí khác" implies service selection is key.
                    if (section.services.length === 0) {
                        toast.error('Vui lòng chọn dịch vụ cho phần Chi phí khác!', { description: new Date().toLocaleString() })
                        return
                    }
                }
            }
            // --- VALIDATION END ---

            // Function to build group for Create Mode
            const createGroupRequest = (groupSamples: Sample[], groupNameStr: string, taxIdStr: string, isOther: boolean) => {
                const sampleRequests = groupSamples.map((sample) => {
                    const serviceDetails = sample.services.map((s) => {
                        // Get the base price (price before any multiplier)
                        const currentPrice = Number(s.servPrice) || 0
                        let basePrice = currentPrice
                        let fastTestTotal = 0
                        let urgentTestTotal = 0

                        // Calculate total based on test type
                        if (s.isUrgentTest) {
                            // Urgent test: current price is already 2x, so base = current / 2
                            basePrice = currentPrice / 2
                            urgentTestTotal = basePrice * 2 // Total = base * 2
                        } else if (s.isFastTest) {
                            // Fast test: current price is already 1.5x, so base = current / 1.5
                            basePrice = currentPrice / 1.5
                            fastTestTotal = basePrice * 1.5 // Total = base * 1.5
                        }

                        return {
                            serviceId: s.id,
                            quantity: s.quantity ?? 1,
                            qdPrice: basePrice,
                            qdContractorName: s.qdContractorName ?? '',
                            qdContractorPrice: s.qdContractorPrice ?? 0,
                            isFastTest: s.isFastTest ?? false,
                            isUrgentTest: s.isUrgentTest ?? false,
                            sampleName: sample.name || '',
                            qdFastTestTotal: Math.round(fastTestTotal),
                            qdUrgentTestTotal: Math.round(urgentTestTotal)
                        }
                    })

                    let sampleDetails: any[] = []

                    if (isOther) {
                        sampleDetails = [
                            {
                                quotationId: 0,
                                isFastTest: false,
                                isUrgentTest: false,
                                isActived: 1
                            }
                        ]
                    } else if (sample.isGrouped && sample.sampleNames) {
                        sampleDetails = sample.sampleNames.map((name) => ({
                            quotationId: 0,
                            sampleName: name,
                            isFastTest: false,
                            isUrgentTest: false,
                            isActived: 1
                        }))
                    } else {
                        sampleDetails = [
                            {
                                quotationId: 0,
                                sampleName: sample.name || '',
                                isFastTest: false,
                                isUrgentTest: false,
                                isActived: 1
                            }
                        ]
                    }

                    return {
                        serviceQuotationSampleDetails: sampleDetails,
                        serviceQuotationDetailRequest: serviceDetails
                    }
                })

                // Calculate group totals (simplified)
                const groupTotal = groupSamples.reduce((sum, s) => {
                    return (
                        sum +
                        s.services.reduce((svSum, sv) => svSum + (Number(sv.servPrice) || 0) * (Number(sv.quantity) || 1), 0)
                    )
                }, 0)

                const calculatedFastTestAmount = groupSamples.reduce(
                    (sum, s) => sum + s.services.filter((sv: any) => sv.isFastTest).length,
                    0
                )
                const calculatedUrgentTestAmount = groupSamples.reduce(
                    (sum, s) => sum + s.services.filter((sv: any) => sv.isUrgentTest).length,
                    0
                )

                return {
                    taxId: Number(taxIdStr) || 0,
                    groupName: groupNameStr,
                    subTotalTitle: 'Tổng phụ',
                    subTotal: 0,
                    groupDiscountTitle: 'Giảm giá',
                    groupDiscount: 0, // Split discount? User input is global discount.
                    // For now assign 0 or handle global discount distribution logic later.
                    // The example payload shows local group discounts. UI only has 1 global discount input.
                    // I will leave 0 for now as per current UI.
                    surchargeAmount: 0,
                    taxAmountTitle: Number(taxIdStr) === 2 ? 'Thuế VAT (8%)' : 'Thuế VAT (5%)',
                    groupTotalTitle: 'Tổng tiền',
                    fastTestAmountTitle: 'Test nhanh',
                    fastTestAmount: calculatedFastTestAmount,
                    urgentTestAmountTitle: 'Test khẩn',
                    urgentTestAmount: calculatedUrgentTestAmount,
                    sampleRequest: sampleRequests
                }
            }

            // Function to build group for Update Mode
            const updateGroupRequest = (groupSamples: Sample[], groupNameStr: string, taxIdStr: string, groupId: number) => {
                const sampleInfos = groupSamples.map((sample: any) => {
                    console.log('sampleInfos', sample)
                    // Map Samples
                    const updateServiceQuotationSampleDetails = sample.sampleNames?.map((name: string, index: number) => ({
                        id: sample.originalSampleIds ? sample.originalSampleIds[index] || 0 : 0,
                        quotationId: id || 0,
                        sampleName: name,
                        isFastTest: false,
                        isUrgentTest: false,
                        isActived: 1
                    })) || [{}]

                    // Map Details - Send ONLY the exact 12 required fields
                    const serviceQuotationDetailInfos = sample.services.map((s: any) => {
                        // Get original detail data if available
                        const original = s.originalDetail || {}

                        // Get the base price (price before any multiplier)
                        const currentPrice = Number(s.servPrice) || Number(original.qdPrice) || 0
                        let basePrice = currentPrice
                        let fastTestTotal = 0
                        let urgentTestTotal = 0

                        // Calculate total based on test type
                        if (s.isUrgentTest ?? false) {
                            // Urgent test: current price is already 2x, so base = current / 2
                            basePrice = currentPrice / 2
                            urgentTestTotal = basePrice * 2 // Total = base * 2
                        } else if (s.isFastTest ?? false) {
                            // Fast test: current price is already 1.5x, so base = current / 1.5
                            basePrice = currentPrice / 1.5
                            fastTestTotal = basePrice * 1.5 // Total = base * 1.5
                        }

                        return {
                            serviceId: s.id,
                            qdDiscount: original.qdDiscount ?? 0,
                            quantity: s.quantity ?? 1,
                            qdPrice: basePrice,
                            qdContractorName: s.qdContractorName ?? original.qdContractorName ?? '',
                            qdContractorPrice: s.qdContractorPrice ?? original.qdContractorPrice ?? 0,
                            isActived: original.isActived ?? 0,
                            taxGroupId: groupId || 0,
                            isFastTest: s.isFastTest ?? false,
                            isUrgentTest: s.isUrgentTest ?? false,
                            qdFastTestTotal: Math.round(fastTestTotal),
                            qdUrgentTestTotal: Math.round(urgentTestTotal)
                        }
                    })

                    return {
                        updateServiceQuotationSampleDetails,
                        serviceQuotationDetailInfos
                    }
                })

                const calculatedFastTestAmount = groupSamples.reduce(
                    (sum, s) => sum + s.services.filter((sv: any) => sv.isFastTest).length,
                    0
                )
                const calculatedUrgentTestAmount = groupSamples.reduce(
                    (sum, s) => sum + s.services.filter((sv: any) => sv.isUrgentTest).length,
                    0
                )

                return {
                    id: groupId || 0,
                    quotationId: id || 0,
                    isActived: data.isActived ?? 0,
                    taxId: Number(taxIdStr) || 0,
                    groupName: groupNameStr,
                    subTotalTitle: 'Tổng phụ',
                    subTotal: 0,
                    groupDiscountTitle: 'Giảm giá',
                    groupDiscount: 0,
                    surchargeAmount: 0,
                    taxAmountTitle: Number(taxIdStr) === 2 ? 'Thuế VAT (8%)' : 'Thuế VAT (5%)',
                    taxAmount: 0,
                    groupTotalTitle: 'Tổng tiền',
                    groupTotal: 0,
                    fastTestAmountTitle: 'Test nhanh',
                    fastTestAmount: calculatedFastTestAmount,
                    urgentTestAmountTitle: 'Test khẩn',
                    urgentTestAmount: calculatedUrgentTestAmount,
                    updateServiceQuotationSampleGroupInfo: sampleInfos
                }
            }

            const taxGroupsRequests = []

            // Add Analysis Group
            if (id) {
                taxGroupsRequests.push(
                    updateGroupRequest(analysisData.samples, groupName || 'A. CHI PHÍ PHÂN TÍCH', taxType, analysisGroupId)
                )
            } else {
                taxGroupsRequests.push(
                    createGroupRequest(analysisData.samples, groupName || 'A. CHI PHÍ PHÂN TÍCH', taxType, false)
                )
            }

            // Add Other Group if it has items
            if (otherData.samples.length > 0) {
                if (id) {
                    taxGroupsRequests.push(
                        updateGroupRequest(otherData.samples, groupNameOther || 'B. CHI PHÍ KHÁC', taxTypeOther, otherGroupId)
                    )
                } else {
                    taxGroupsRequests.push(
                        createGroupRequest(otherData.samples, groupNameOther || 'B. CHI PHÍ KHÁC', taxTypeOther, true)
                    )
                }
            } else if (id && otherGroupId) {
                // If updating and group B existed but now empty, we might need to send it empty to clear it?
                // Or ignore? Assuming standard update logic handles missing groups or expects empty list.
                // The requirement says "truyền toàn bộ giá trị". So if we have an ID for group B, we should send it.
                // But if user deleted all samples in group B...
                taxGroupsRequests.push(updateGroupRequest([], groupNameOther || 'B. CHI PHÍ KHÁC', taxTypeOther, otherGroupId))
            }

            // servTypeId: nếu chọn phân loại môi trường (id = 3) thì type = 3, còn lại là 0
            const globalServTypeId = servTypeId === '3' ? 3 : 0

            const payload: any = {
                customerId: selectedCustomer?.id || 0,
                quotationDiscountTotal: discount,
                quotationPublicationCost: quotationPublicationCost,
                cusTelContact: data.telContact || selectedCustomer?.telContact || '',
                cusContactPerson: data.contactPerson || selectedCustomer?.contactPerson || '',
                isActived: id ? (detailData?.isActived ?? 1) : 0,
                emplCreatedId: creatorId || info?.id || 1,
                companyAddress: data.companyAddress || ''
            }

            // Bind purpose IDs to payload
            if (selectedPurposeName) {
                const purpose = samplePurposeData.find((p) => p.name === selectedPurposeName)

                console.log('selectedPurposeName', selectedPurposeName)
                console.log('purpose', purpose)

                if (purpose) {
                    payload.receiptFileId = purpose.receiptFileId
                    payload.quotationFileId = purpose.quotationFileId
                }
            }

            // Handle differences in root keys between create and update
            if (id) {
                // Update mode - no servTypeId needed
                payload.serviceQuotationTaxGroups = taxGroupsRequests
            } else {
                // Create mode
                payload.servTypeId = globalServTypeId
                payload.quotationTotal = totalPrice
                payload.quotationAttachment = ''
                payload.serviceQuotationTaxGroupsRequests = taxGroupsRequests
            }

            console.log('payload', payload)

            console.log('=== LOG PAYLOAD CUỐI CÙNG ===')
            console.log('payload:', JSON.stringify(payload, null, 2))
            console.log('==============================')

            // Nếu là khách hàng mới hoàn toàn (Only for Create)
            if (!selectedCustomer && !id) {
                payload.customerId = 0
                const trimmed = (data.fullName || '').trim().replace(/\s+/g, ' ')
                const parts = trimmed.split(' ')
                const firstName = parts[0] || ''
                const lastName = parts.slice(1).join(' ') || ''

                payload.customerCatalogRequest = {
                    companyCode: data.companyCode ?? '',
                    companyName: data.companyName ?? '',
                    companyTaxCode: data.companyTaxCode ?? '',
                    companyTel: data.companyTel ?? '',
                    companyEmail: data.companyEmail ?? '',
                    companyWebsite: data.companyWebsite ?? '',
                    companyAccountNumber: data.companyAccountNumber ?? '',
                    taxCode: data.taxCode ?? '',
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
                    wardId: data.wardId ?? null,
                    typeId: data.typeId ?? undefined,
                    companyAddress: data.companyAddress ?? ''
                }
            }

            // Populate Group Financial Details for confirmation dialog
            const groupAData = taxGroupsRequests[0]
            if (groupAData) {
                // Calculate subTotal from actual analysis services
                const analysisSubTotal = analysisData.total

                // Calculate Tax (5%) and Total
                groupAData.subTotal = analysisSubTotal
                const currentDiscountA = groupAFinancials?.groupDiscount ?? discount
                groupAData.groupDiscount = currentDiscountA

                const surchargeA = groupAFinancials?.surchargeAmount || 0
                groupAData.surchargeAmount = surchargeA // Ensure surcharge is saved
                const taxableAmountA = Math.max(0, analysisSubTotal + surchargeA - currentDiscountA)
                const taxA = Math.round(taxableAmountA * 0.05)
                groupAData.taxAmount = taxA
                groupAData.groupTotal = taxableAmountA + taxA

                setGroupAFinancials({
                    groupName: groupAData.groupName || 'A. CHI PHÍ PHÂN TÍCH',
                    // Use existing titles from state (edit mode) or defaults
                    subTotalTitle: groupAFinancials?.subTotalTitle || groupAData.subTotalTitle || 'Tổng phụ',
                    subTotal: groupAData.subTotal, // Use calculated total
                    groupDiscountTitle: groupAFinancials?.groupDiscountTitle || groupAData.groupDiscountTitle || 'Giảm giá',
                    groupDiscount: groupAData.groupDiscount, // Use global discount
                    surchargeAmountTitle: groupAFinancials?.surchargeAmountTitle || groupAData.surchargeAmountTitle || 'Phí phụ',
                    surchargeAmount: groupAFinancials?.surchargeAmount || groupAData.surchargeAmount || 0,
                    taxAmountTitle: groupAFinancials?.taxAmountTitle || groupAData.taxAmountTitle || 'Thuế VAT (5%)',
                    taxAmount: groupAData.taxAmount,
                    groupTotalTitle: groupAFinancials?.groupTotalTitle || groupAData.groupTotalTitle || 'Tổng tiền',
                    groupTotal: groupAData.groupTotal,
                    urgentTestAmountTitle:
                        groupAFinancials?.urgentTestAmountTitle || groupAData.urgentTestAmountTitle || 'Test nhanh',
                    urgentTestAmount: groupAData.urgentTestAmount || 0,
                    fastTestAmountTitle: groupAFinancials?.fastTestAmountTitle || groupAData.fastTestAmountTitle || 'Test khẩn',
                    fastTestAmount: groupAData.fastTestAmount || 0
                })
            }

            const groupBData = taxGroupsRequests[1]
            if (groupBData) {
                // Calculate subTotal from actual other services
                const otherSubTotal = otherData.total

                // Calculate Tax (8%) and Total
                groupBData.subTotal = otherSubTotal
                const currentDiscountB = groupBFinancials?.groupDiscount ?? 0
                groupBData.groupDiscount = currentDiscountB

                const surchargeB = groupBFinancials?.surchargeAmount || 0
                groupBData.surchargeAmount = surchargeB // Ensure surcharge is saved
                // Calculate Tax (8%) and Total on Base (Sub + Sur - Disc)
                const taxableAmountB = Math.max(0, otherSubTotal + surchargeB - currentDiscountB)
                const taxB = Math.round(taxableAmountB * 0.08)
                groupBData.taxAmount = taxB
                groupBData.groupTotal = taxableAmountB + taxB

                setGroupBFinancials({
                    groupName: groupBData.groupName || 'B. CHI PHÍ KHÁC',
                    // Use existing titles from state (edit mode) or defaults
                    subTotalTitle: groupBFinancials?.subTotalTitle || groupBData.subTotalTitle || 'Tổng phụ',
                    subTotal: groupBData.subTotal, // Use calculated total
                    groupDiscountTitle: groupBFinancials?.groupDiscountTitle || groupBData.groupDiscountTitle || 'Giảm giá',
                    groupDiscount: currentDiscountB, // Preserve Group B discount
                    surchargeAmountTitle: groupBFinancials?.surchargeAmountTitle || groupBData.surchargeAmountTitle || 'Phí phụ',
                    surchargeAmount: groupBFinancials?.surchargeAmount || groupBData.surchargeAmount || 0,
                    taxAmountTitle: groupBFinancials?.taxAmountTitle || groupBData.taxAmountTitle || 'Thuế VAT (8%)',
                    taxAmount: groupBData.taxAmount,
                    groupTotalTitle: groupBFinancials?.groupTotalTitle || groupBData.groupTotalTitle || 'Tổng tiền',
                    groupTotal: groupBData.groupTotal,
                    urgentTestAmountTitle:
                        groupBFinancials?.urgentTestAmountTitle || groupBData.urgentTestAmountTitle || 'Test nhanh',
                    urgentTestAmount: groupBData.urgentTestAmount || 0,
                    fastTestAmountTitle: groupBFinancials?.fastTestAmountTitle || groupBData.fastTestAmountTitle || 'Test khẩn',
                    fastTestAmount: groupBData.fastTestAmount || 0
                })
            } else {
                setGroupBFinancials(null)
            }

            setConfirmData(payload)
            setShowConfirm(true)
        },
        [
            analysisData,
            otherData,
            selectedCustomer,
            discount,
            totalPrice,
            groupName,
            groupNameOther,
            taxType,
            taxTypeOther,
            info,
            id,
            analysisGroupId,
            otherGroupId,
            creatorId,
            groupAFinancials,
            groupBFinancials,
            selectedPurposeName
        ]
    )

    const createQuotationMutation = useMutation({
        mutationFn: quotationApi.create,
        onSuccess: () => {
            handleSuccess()
        }
    })

    const updateQuotationMutation = useMutation({
        mutationFn: (data: any) => quotationApi.updateV2(id!, data),
        onSuccess: () => {
            handleSuccess()
        }
    })

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: ['customer-quotation-api'] })

        // reset notification
        queryClient.invalidateQueries({ queryKey: ['getReport-pending-workflow-counts'] })

        toastSuccess({
            keyLang: id ? 'Cập nhật báo giá thành công' : 'Tạo báo giá thành công'
        })
        setOpen(false)
        setShowConfirm(false)
    }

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
    const handleFinalSave = useCallback(() => {
        if (!showConfirm || !confirmData) {
            return
        }

        console.log('confirmData', confirmData)

        if (id) {
            updateQuotationMutation.mutate(confirmData)
        } else {
            createQuotationMutation.mutate(confirmData)
            console.log('confirmData', confirmData)
        }
    }, [setOpen, confirmData, showConfirm, id])

    /**
     * Xóa một dịch vụ khỏi danh sách đã chọn và tính lại tổng tiền
     */
    const handleRemoveService = useCallback(
        (serviceId: number) => {
            // Just update confirmData for the dialog,
            // we cannot easily update the source SampleSearchSelection state from here.
            setConfirmData((prev: any) => {
                if (!prev) return null

                // Handle structure diff between create and update
                const groupKey = id ? 'serviceQuotationTaxGroups' : 'serviceQuotationTaxGroupsRequests'
                const groups = prev[groupKey] || []

                // Recursively remove
                const newTaxGroups = groups.map((group: any) => {
                    if (id) {
                        // Update Structure
                        return {
                            ...group,
                            updateServiceQuotationSampleGroupInfo: group.updateServiceQuotationSampleGroupInfo.map(
                                (info: any) => ({
                                    ...info,
                                    serviceQuotationDetailInfos: info.serviceQuotationDetailInfos.filter(
                                        (s: any) => s.serviceId !== serviceId
                                    )
                                })
                            )
                        }
                    } else {
                        // Create Structure
                        return {
                            ...group,
                            sampleRequest: group.sampleRequest.map((sample: any) => ({
                                ...sample,
                                serviceQuotationDetailRequest: sample.serviceQuotationDetailRequest.filter(
                                    (s: any) => s.serviceId !== serviceId
                                )
                            }))
                        }
                    }
                })

                return {
                    ...prev,
                    [groupKey]: newTaxGroups
                }
            })
        },
        [id]
    )

    const handleAnalysisSelectionChange = useCallback(
        (selected: CusServiceCatalogResType[], total: number, samplesData: Sample[]) => {
            if (!open) return
            setAnalysisData({ selected, total, samples: samplesData })
        },
        [open]
    )

    const handleOtherSelectionChange = useCallback(
        (selected: CusServiceCatalogResType[], total: number, samplesData: Sample[]) => {
            if (!open) return
            setOtherData({ selected, total, samples: samplesData })
        },
        [open]
    )

    // Hỗ trợ phím tắt Enter và Tab để di chuyển giữa các trường
    useEnterAsTab(formRef, {
        isActived: !showConfirm,
        onActionShortcut: () => setOpen(false),
        onSubmitShortcut: () => form.handleSubmit(handleSave)()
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

    return (
        <CustomDialog open={open} onOpenChange={setOpen}>
            <CustomDialogContent
                onOpenAutoFocus={(e) => e.preventDefault()}
                className='h-[96vh] gap-0 rounded flex flex-col p-0 [&>button.absolute.right-4.top-4]:hidden
                md:w-[95vw]! w-full'
            >
                <CustomDialogHeader className='flex mb-0 flex-row items-center justify-between p-3 border-b shrink-0'>
                    <CustomDialogTitle>{id ? t('Chỉnh sửa báo giá') : t('Thêm mới báo giá')}</CustomDialogTitle>
                    <div className='items-center gap-6 mx-auto hidden md:flex'>
                        {/* Service Type */}
                        <div className='flex items-center gap-2'>
                            <span className='text-sm text-gray-500 whitespace-nowrap font-medium'>Phân loại (F2):</span>
                            <CusSelectDropdown
                                open={classificationOpen}
                                onOpenChange={(open) => {
                                    setClassificationOpen(open)
                                    if (open) setCreatorOpen(false)
                                }}
                                defaultLabel='-- Chọn --'
                                noBorder
                                allLabel='-- Chọn --'
                                onChange={(_, val) => {
                                    setServTypeId(val)
                                    setClassificationOpen(false)
                                    // Focus to first sample input after small delay to allow render
                                    setTimeout(() => {
                                        analysisSelectionRef.current?.focusToFirstSample()
                                    }, 100)
                                }}
                                options={serviceTypeOptions}
                                paramKey='serviceType'
                                selectedValue={servTypeId}
                            />
                        </div>

                        <div className='h-4 w-px bg-gray-300' />

                        {/* Creator Info */}
                        <div className='flex items-center gap-2'>
                            <span className='text-sm text-gray-500 whitespace-nowrap font-medium'>Người lập (F3):</span>
                            <CusSelectDropdown
                                open={creatorOpen}
                                onOpenChange={(open) => {
                                    setCreatorOpen(open)
                                    if (open) setClassificationOpen(false)
                                }}
                                defaultLabel='-- Chọn --'
                                noBorder
                                onChange={(_, val) => {
                                    setCreatorId(Number(val))
                                    setCreatorOpen(false)
                                }}
                                options={employeeOptions}
                                paramKey='creator'
                                selectedValue={creatorId?.toString() || ''}
                            />
                        </div>
                    </div>
                    <ButtonsActionForm
                        onCancel={() => setOpen(false)}
                        isSaving={createEmployeeMutation.isPending || updateCustomerMutation.isPending}
                        saveFormId='add-customer-form'
                    />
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

                <div className='flex-1 overflow-hidden bg-[#f9f9f9] dark:bg-[#1e1e1e] relative'>
                    {isLoadingDetail && (
                        <div className='absolute inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm'>
                            <Loader2 className='h-8 w-8 animate-spin text-primary' />
                        </div>
                    )}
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

                                                {/* Edit/Save/Cancel buttons - Only show when customer is selected */}
                                                {selectedCustomer && (
                                                    <div className='flex items-center gap-2'>
                                                        {!isEditingCustomer ? (
                                                            <Button
                                                                type='button'
                                                                variant='ghost'
                                                                size='sm'
                                                                onClick={() => setIsEditingCustomer(true)}
                                                                className='h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50'
                                                            >
                                                                Chỉnh sửa
                                                            </Button>
                                                        ) : (
                                                            <>
                                                                <Button
                                                                    type='button'
                                                                    variant='ghost'
                                                                    size='sm'
                                                                    onClick={() => {
                                                                        setIsEditingCustomer(false)
                                                                        // Reset form to original customer data
                                                                        if (selectedCustomer) {
                                                                            handleSelectCustomer(selectedCustomer)
                                                                        }
                                                                    }}
                                                                    className='h-7 text-xs text-gray-600 hover:text-gray-700 hover:bg-gray-100'
                                                                >
                                                                    Hủy
                                                                </Button>
                                                                <Button
                                                                    type='button'
                                                                    variant='default'
                                                                    size='sm'
                                                                    onClick={handleUpdateCustomer}
                                                                    disabled={updateCustomerMutation.isPending}
                                                                    className='h-7 text-xs'
                                                                >
                                                                    {updateCustomerMutation.isPending ? 'Đang lưu...' : 'Lưu'}
                                                                </Button>
                                                            </>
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
                                                            placeholder={t('ERP_CR_CUS_FORM_PHONE_INPUT')}
                                                            className={`placeholder:text-sm rounded h-8 ${
                                                                errors.telContact ? 'border-destructive' : ''
                                                            }`}
                                                            {...register('telContact')}
                                                            onChange={handlePhoneChange}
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
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>Người LHTG</CustomLabel>
                                                    <CustomInput
                                                        placeholder='Nhập tên người liên hệ trung gian'
                                                        name='cusIntermediaryContactPerson'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        SDT Người LHTG
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder='Nhập SĐT người trung gian'
                                                        name='cusIntermediaryTelContact'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
                                                    />
                                                </div>

                                                <div className='flex gap-3 items-start'>
                                                    <CustomLabel className='whitespace-nowrap w-[100px]'>
                                                        <LangText langKey='ERP_CR_CUS_FORM_EMAIL' />
                                                    </CustomLabel>
                                                    <CustomInput
                                                        placeholder={t('Nhập email khách hàng')}
                                                        name='email'
                                                        register={register}
                                                        errors={errors}
                                                        disabled={!!selectedCustomer && !isEditingCustomer}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Quotation Purpose Section */}
                                        <div className='flex flex-col gap-3 mb-4'>
                                            <h2 className='text-[15px] font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-1'>
                                                <ClipboardList className='w-4 h-4' />
                                                <span>Mục đích báo giá</span>
                                            </h2>
                                            <div className='flex gap-3 items-start'>
                                                <DropdownMenu open={purposeOpen} onOpenChange={setPurposeOpen}>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type='button'
                                                            className='flex w-full items-center justify-between rounded border border-input bg-transparent px-3 py-1 text-sm h-8 hover:bg-accent hover:text-accent-foreground'
                                                        >
                                                            <span className='truncate flex-1 text-left'>
                                                                {selectedPurposeName || '-- Chọn mục đích báo giá --'}
                                                            </span>
                                                            <ChevronDown className='h-4 w-4 opacity-50 shrink-0' />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align='end' className='w-full min-w-[300px]'>
                                                        {samplePurposeData.map((item) => (
                                                            <DropdownMenuItem
                                                                key={item.name}
                                                                onSelect={() => {
                                                                    setSelectedPurposeName(item.name)
                                                                    setPurposeOpen(false)
                                                                }}
                                                                className='flex items-center justify-between cursor-pointer'
                                                            >
                                                                {item.name}
                                                                {selectedPurposeName === item.name && (
                                                                    <Check className='h-4 w-4' />
                                                                )}
                                                            </DropdownMenuItem>
                                                        ))}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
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
                                                    <label className='flex items-center gap-2 cursor-pointer'>
                                                        <input
                                                            type='radio'
                                                            name='billingType'
                                                            value='same'
                                                            checked={billingType === 'same'}
                                                            onChange={() => {
                                                                setBillingType('same')
                                                                setIsBillingExpanded(false)
                                                                // Copy customer info to billing fields
                                                                const fullName = form.getValues('fullName')
                                                                const address = form.getValues('address')
                                                                const taxCode = form.getValues('taxCode')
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

                                                    <label className='flex items-center gap-2 cursor-pointer'>
                                                        <input
                                                            type='radio'
                                                            name='billingType'
                                                            value='different'
                                                            checked={billingType === 'different'}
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
                                                            disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                            disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                            disabled={!!selectedCustomer && !isEditingCustomer}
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
                                                            disabled={!!selectedCustomer && !isEditingCustomer}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div
                                    ref={detailRef}
                                    className='w-full md:w-[70%] bg-white rounded md:h-full flex flex-col overflow-hidden shrink-0'
                                >
                                    <div className='flex-1 overflow-y-auto'>
                                        {/* Empty state removed - always show service selection */}

                                        {/* Analysis Cost Section - Always show */}
                                        <div className='flex flex-col border-b border-t  bg-white z-50 px-3 sticky top-0'>
                                            {/* Header Row: Title + Tax + Group Toggler */}
                                            <div className='flex items-center justify-between  bg-white'>
                                                <div className='flex items-center gap-1 flex-1'>
                                                    <Button
                                                        type='button'
                                                        variant='ghost'
                                                        size='icon'
                                                        className='h-6 w-6 p-0 text-gray-400 hover:text-gray-900 shrink-0'
                                                        onClick={() => setIsAnalysisExpanded(!isAnalysisExpanded)}
                                                    >
                                                        {isAnalysisExpanded ? (
                                                            <ChevronDown className='h-4 w-4' />
                                                        ) : (
                                                            <ChevronRight className='h-4 w-4' />
                                                        )}
                                                    </Button>
                                                    <Input
                                                        value={groupName}
                                                        onChange={(e) => setGroupName(e.target.value)}
                                                        className='font-semibold text-purple-800 border-transparent hover:border-gray-200  bg-transparent h-9 text-base w-full max-w-[300px] px-2 rounded transition-colors'
                                                        placeholder='Nhập tên nhóm chi phí...'
                                                    />

                                                    <div className='h-4 w-px bg-gray-300 mx-2' />

                                                    <div className='flex items-center gap-2'>
                                                        <span className='text-sm text-gray-500 whitespace-nowrap'>VAT: 5%</span>
                                                        {/* <CusSelectDropdown
                                                            defaultLabel='0%'
                                                            noBorder
                                                            allLabel='0%'
                                                            onChange={(_, val) => setTaxType(val || '1')}
                                                            options={taxOptions}
                                                            paramKey='tax'
                                                            selectedValue={taxType}
                                                        /> */}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Grouped Sample Inputs - Only visible if grouped */}
                                        </div>

                                        <div className={!isAnalysisExpanded ? 'hidden' : ''}>
                                            <SampleSearchSelection
                                                key={`analysis-${uniqueKey}`}
                                                ref={analysisSelectionRef}
                                                onSelectionChange={handleAnalysisSelectionChange}
                                                onChangePrice={setIsChangePrice}
                                                onGroupModeChange={(val) => setIsGrouped(val)}
                                                servTypeId={servTypeId}
                                                hideAddButton={true}
                                                initialSamples={initialAnalysisSamples}
                                                stickyTopOffset={37}
                                                validationErrors={validationErrors}
                                                onClearValidationError={clearValidationError}
                                                excludeServTypeId={9}
                                            />
                                        </div>

                                        {/* Other Costs Section */}
                                        {showOtherCosts && (
                                            <>
                                                <div className='flex flex-col border-b border-t  bg-white z-50 px-3 sticky top-0'>
                                                    <div className='flex items-center justify-between  bg-white'>
                                                        <div className='flex items-center gap-1 flex-1'>
                                                            <Button
                                                                type='button'
                                                                variant='ghost'
                                                                size='icon'
                                                                className='h-6 w-6 p-0 text-gray-400 hover:text-gray-900 shrink-0'
                                                                onClick={() => setIsOtherExpanded(!isOtherExpanded)}
                                                            >
                                                                {isOtherExpanded ? (
                                                                    <ChevronDown className='h-4 w-4' />
                                                                ) : (
                                                                    <ChevronRight className='h-4 w-4' />
                                                                )}
                                                            </Button>
                                                            <Input
                                                                value={groupNameOther}
                                                                onChange={(e) => setGroupNameOther(e.target.value)}
                                                                className='font-semibold text-purple-800 border-transparent hover:border-gray-200  bg-transparent h-9 text-base w-full max-w-[300px] px-2 rounded transition-colors'
                                                                placeholder='Nhập tên nhóm chi phí...'
                                                            />

                                                            <div className='h-4 w-px bg-gray-300 mx-2' />

                                                            <div className='flex items-center gap-2'>
                                                                <span className='text-sm text-gray-500 whitespace-nowrap'>
                                                                    VAT: 8%
                                                                </span>
                                                                {/* <CusSelectDropdown
                                                                    defaultLabel='0%'
                                                                    noBorder
                                                                    allLabel='0%'
                                                                    onChange={(_, val) => setTaxTypeOther(val || '2')}
                                                                    options={taxOptions}
                                                                    paramKey='taxOther'
                                                                    selectedValue={taxTypeOther}
                                                                /> */}
                                                            </div>
                                                        </div>
                                                        <Button
                                                            type='button'
                                                            variant='ghost'
                                                            size='icon'
                                                            className='h-8 w-8 text-red-400 hover:text-red-500'
                                                            onClick={() => {
                                                                setShowOtherCosts(false)
                                                                setOtherData({ selected: [], total: 0, samples: [] })
                                                            }}
                                                            title='Xóa nhóm chi phí khác'
                                                        >
                                                            <Trash2 className='h-4 w-4' />
                                                        </Button>
                                                    </div>
                                                </div>

                                                <div className={!isOtherExpanded ? 'hidden' : ''}>
                                                    <SampleSearchSelection
                                                        key={`other-costs-${showOtherCosts}`} // Force re-mount when toggled to ensure clean state
                                                        onSelectionChange={handleOtherSelectionChange}
                                                        onChangePrice={setIsChangePrice}
                                                        servTypeId={'9'} // Force 'CHI PHÍ KHÁC' for Other Costs section
                                                        isSimpleMode={true}
                                                        initialSamples={initialOtherSamples}
                                                        validationErrors={validationErrors}
                                                        onClearValidationError={clearValidationError}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Add Custom Service Form - Sticky above footer */}
                                    {showAddCustomServiceForm && (
                                        <div className='border-t bg-white sticky bottom-0 z-50'>
                                            <AddCustomService
                                                ref={customServiceRef}
                                                sampleCount={
                                                    otherData.samples[0]?.sampleNames?.length ||
                                                    analysisData.samples[0]?.sampleNames?.length ||
                                                    1
                                                }
                                                servTypeId={customServiceTypeId} // Use dynamic ID based on which button was clicked
                                                onAdd={(customService, newId) => {
                                                    console.log('=== CUSTOM SERVICE ADDED ===')
                                                    console.log('Custom Service Data:', customService)
                                                    console.log('New ID:', newId)
                                                    console.log('Will be added to Other Costs section')
                                                    console.log('===========================')
                                                    // TODO: Add logic to integrate this into otherData
                                                    queryClient.invalidateQueries({ queryKey: ['service-tree'] })

                                                    // Trigger highlight in the main analysis selection tree
                                                    if (newId) {
                                                        analysisSelectionRef.current?.highlightService(newId)
                                                    }

                                                    setShowAddCustomServiceForm(false) // Close form after adding
                                                }}
                                                onCancel={() => setShowAddCustomServiceForm(false)}
                                            />
                                        </div>
                                    )}

                                    {/* Footer luôn hiển thị, không cần chọn servTypeId */}
                                    <div className='px-3 py-2 border-t bg-gray-50 flex flex-wrap items-center justify-between gap-3 mt-auto shrink-0 z-40 relative'>
                                        {/* Left Side: Buttons */}
                                        <div className='flex items-center gap-2'>
                                            {!showAddCustomServiceForm ? (
                                                <>
                                                    <Button
                                                        type='button'
                                                        size='sm'
                                                        className='rounded h-7 text-xs bg-blue-100 text-blue-600 hover:text-white hover:bg-blue-600'
                                                        onClick={() => analysisSelectionRef.current?.handleAddSection()}
                                                    >
                                                        <Plus className='w-3 h-3 mr-1.5' />
                                                        Mẫu mới (Shift + F4)
                                                    </Button>

                                                    {!showOtherCosts ? (
                                                        <Button
                                                            type='button'
                                                            size='sm'
                                                            className='rounded h-7 text-xs bg-blue-100 text-blue-600 hover:text-white hover:bg-blue-600'
                                                            onClick={() => {
                                                                setShowOtherCosts(true)
                                                                analysisSelectionRef.current?.collapseAll()
                                                            }}
                                                        >
                                                            <Plus className='w-3 h-3 mr-1.5' />
                                                            Chi phí khác (Shift + F5)
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            type='button'
                                                            size='sm'
                                                            className='rounded h-7 text-xs bg-orange-100 text-orange-600 hover:text-white hover:bg-orange-600'
                                                            onClick={() => {
                                                                setCustomServiceTypeId('9') // Force 'CHI PHÍ KHÁC'
                                                                setShowAddCustomServiceForm(true)
                                                            }}
                                                        >
                                                            <Plus className='w-3 h-3 mr-1.5' />
                                                            Thêm mục chi phí khác
                                                        </Button>
                                                    )}

                                                    <Button
                                                        type='button'
                                                        size='sm'
                                                        className='rounded h-7 text-xs bg-green-100 text-green-600 hover:text-white hover:bg-green-600'
                                                        onClick={() => {
                                                            setCustomServiceTypeId(servTypeId || '9')
                                                            setShowAddCustomServiceForm(true)
                                                        }}
                                                    >
                                                        <Plus className='w-3 h-3 mr-1.5' />
                                                        Chỉ tiêu mới (Shift + F6)
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button
                                                        type='button'
                                                        size='sm'
                                                        variant='outline'
                                                        className='rounded h-7 text-xs bg-red-50 text-red-500 hover:text-white hover:bg-red-500'
                                                        onClick={() => customServiceRef.current?.cancel()}
                                                    >
                                                        Hủy (Shift + F12)
                                                    </Button>
                                                    <Button
                                                        type='button'
                                                        size='sm'
                                                        className='rounded h-7 text-xs bg-blue-600 text-white hover:bg-blue-700'
                                                        onClick={() => customServiceRef.current?.save()}
                                                    >
                                                        Lưu chỉ tiêu (Shift + F9)
                                                    </Button>
                                                </>
                                            )}
                                        </div>

                                        {/* Right Side: Summary */}
                                        <div className='flex items-center gap-4 text-xs ml-auto'>
                                            {/* <div className='flex items-center gap-1.5'>
                                                <span className='text-gray-600'>Tổng:</span>
                                                <span className='font-semibold text-gray-900'>
                                                    {totalPrice.toLocaleString('vi-VN')}đ
                                                </span>
                                            </div> */}

                                            {/* <div className='flex items-center gap-1.5'>
                                                <span className='text-gray-600'>Giảm:</span>
                                                <div className='flex items-center gap-1'>
                                                    <input
                                                        className='w-[70px] text-right border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                                        placeholder='0'
                                                        value={discount === 0 ? '' : discount.toLocaleString('vi-VN')}
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/\D/g, '')
                                                            setDiscount(val ? parseInt(val) : 0)
                                                        }}
                                                    />
                                                    <span>đ</span>
                                                    <span className='text-gray-400 mx-1'>|</span>
                                                    <input
                                                        className='w-[50px] text-right border-b border-gray-300 focus:border-blue-500 outline-none pb-0.5 bg-transparent'
                                                        placeholder='0'
                                                        value={
                                                            totalPrice > 0 && discount > 0
                                                                ? Math.round((discount / totalPrice) * 100)
                                                                : ''
                                                        }
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/\D/g, '')
                                                            const percent = parseInt(val) || 0
                                                            if (percent >= 0 && percent <= 100) {
                                                                const discountAmount = Math.round((totalPrice * percent) / 100)
                                                                setDiscount(discountAmount)
                                                            }
                                                        }}
                                                    />
                                                    <span>%</span>
                                                </div>
                                            </div> */}

                                            <div className='flex items-center gap-1.5 pl-3 pr-4 border-l border-gray-300'>
                                                <span className='font-semibold text-gray-700'>
                                                    {id ? 'Tổng thanh toán:' : 'Tổng tiền dịch vụ:'}
                                                </span>
                                                <span className='font-bold text-lg text-green-600'>
                                                    {(() => {
                                                        const groupATotal = groupAFinancials
                                                            ? analysisData.total +
                                                              (groupAFinancials.surchargeAmount || 0) -
                                                              (groupAFinancials.groupDiscount || 0) +
                                                              (groupAFinancials.taxAmount || 0)
                                                            : analysisData.total

                                                        const groupBTotal = groupBFinancials
                                                            ? otherData.total +
                                                              (groupBFinancials.surchargeAmount || 0) -
                                                              (groupBFinancials.groupDiscount || 0) +
                                                              (groupBFinancials.taxAmount || 0)
                                                            : otherData.total

                                                        return (groupATotal + groupBTotal).toLocaleString('vi-VN')
                                                    })()}
                                                    <span className='text-xs font-normal text-green-600 ml-0.5'>đ</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </FormProvider>
                </div>

                <QuotationFooter
                    setDiscount={setDiscount}
                    discount={discount}
                    totalPrice={(() => {
                        const groupATotal = groupAFinancials
                            ? analysisData.total +
                              (groupAFinancials.surchargeAmount || 0) -
                              (groupAFinancials.groupDiscount || 0) +
                              (groupAFinancials.taxAmount || 0)
                            : analysisData.total

                        const groupBTotal = groupBFinancials
                            ? otherData.total +
                              (groupBFinancials.surchargeAmount || 0) -
                              (groupBFinancials.groupDiscount || 0) +
                              (groupBFinancials.taxAmount || 0)
                            : otherData.total

                        return groupATotal + groupBTotal
                    })()}
                    totalSelected={totalSelected}
                    saveFormId={'add-customer-form'}
                    onBack={() => setOpen(false)}
                    isSaving={createEmployeeMutation.isPending || updateCustomerMutation.isPending}
                />
            </CustomDialogContent>

            {/* REQUIRED, khi có popup trồng nhau, bị dính 2 onConfirm khi shortcut  */}
            {showConfirm && (
                <QuotationConfirmation
                    open={showConfirm}
                    onOpenChange={setShowConfirm}
                    customerInfo={form.getValues()}
                    services={selectedServices}
                    servicesTree={selectedServicesTree}
                    discount={discount}
                    totalPrice={totalPrice}
                    quotationPublicationCost={quotationPublicationCost}
                    onPublicationCostChange={(val) => {
                        setQuotationPublicationCost(val)
                        setConfirmData((prev: any) => (prev ? { ...prev, quotationPublicationCost: val } : null))
                    }}
                    onConfirm={handleFinalSave}
                    onRemoveService={handleRemoveService}
                    onDiscountChange={(val) => {
                        setDiscount(val)
                        setConfirmData((prev: any) => (prev ? { ...prev, quotationDiscountTotal: val } : null))
                    }}
                    groupAFinancials={groupAFinancials}
                    groupBFinancials={groupBFinancials}
                    onGroupAFinancialsChange={(financials) => {
                        console.log('onGroupAFinancialsChange index', financials)
                        setGroupAFinancials(financials)
                        // Update confirmData with new financial values
                        setConfirmData((prev: any) => {
                            if (!prev) return null
                            const taxGroups = prev.serviceQuotationTaxGroups || prev.serviceQuotationTaxGroupsRequests
                            if (taxGroups && taxGroups[0]) {
                                taxGroups[0] = { ...taxGroups[0], ...financials }
                            }
                            return { ...prev }
                        })
                    }}
                    onGroupBFinancialsChange={(financials) => {
                        setGroupBFinancials(financials)
                        // Update confirmData with new financial values
                        setConfirmData((prev: any) => {
                            if (!prev) return null
                            const taxGroups = prev.serviceQuotationTaxGroups || prev.serviceQuotationTaxGroupsRequests
                            if (taxGroups && taxGroups[1]) {
                                taxGroups[1] = { ...taxGroups[1], ...financials }
                            }
                            return { ...prev }
                        })
                    }}
                    groupACount={analysisData.selected.length}
                    groupBCount={otherData.selected.length}
                />
            )}
        </CustomDialog>
    )
}
