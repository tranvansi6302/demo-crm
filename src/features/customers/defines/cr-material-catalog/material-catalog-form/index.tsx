import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarIcon, Plus, Trash2, Search as SearchIcon, X, AlertCircle } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import SupplierForm from '~/features/supplier/add-supplier'
import { supplierApi } from '~/features/supplier/supplier.api'
import type { SupplierResType } from '~/features/supplier/supplier.type'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { CustomButton } from '~/components/customs/cus-button'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { Button } from '~/shadcn/button'
import { Calendar } from '~/shadcn/calendar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '~/shadcn/dialog'
import { Input } from '~/shadcn/input'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/shadcn/table'
import { Breadcrumb } from '~/components/bread-crumb'
import { materialApi } from '../material-catalog.api'
import { useAuthStore } from '~/stores/auth.store'
import { toastError, toastSuccess } from '~/libs/toast.lib'

interface Product {
    id: string
    code: string
    category: string
    name: string
    quantity: string
    unit: string
    price: string
    taxValues: string // VAT %
    originalId?: number // ID từ API để track sản phẩm gốc
    isNew?: boolean // Đánh dấu sản phẩm mới
    isDeleted?: boolean // Đánh dấu sản phẩm đã xóa
}

export default function MaterialForm() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const params = useParams<{ id?: string }>()
    const isEditMode = !!params.id
    const orderId = params.id ? Number(params.id) : null

    const [invoiceNumber, setInvoiceNumber] = useState<string>('')
    const [invoiceDate, setInvoiceDate] = useState<string>('')
    const [invoiceDateDisplay, setInvoiceDateDisplay] = useState<string>('')
    const [selectedSupplier, setSelectedSupplier] = useState<string>('')
    const [products, setProducts] = useState<Product[]>([
        {
            id: '1',
            code: '',
            category: '',
            name: '',
            quantity: '',
            unit: '',
            price: '',
            taxValues: '8',
            isNew: false,
            isDeleted: false
        }
    ])
    const [originalProducts, setOriginalProducts] = useState<Product[]>([]) // Lưu trữ sản phẩm gốc để so sánh
    const [focusedCell, setFocusedCell] = useState<{ row: number; col: number }>({
        row: 0,
        col: 2 // Mặc định focus vào cột "name"
    })

    const inputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})
    const invoiceNumberRef = useRef<HTMLInputElement>(null)
    const invoiceDateRef = useRef<HTMLInputElement>(null)
    const supplierSearchRef = useRef<HTMLInputElement>(null)

    const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false)
    const [supplierSearchKeyword, setSupplierSearchKeyword] = useState('')
    const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string>('')

    // Fetch suppliers from API
    const {
        data: suppliers = [],
        isLoading: isLoadingSuppliers,
        refetch: refetchSuppliers
    } = useQuery({
        queryKey: ['suppliers'],
        queryFn: () => supplierApi.getAll({ isActived: 1 })
    })

    // Fetch purchase order data when in edit mode - luôn gọi API mới, không cache
    const { data: purchaseOrderData, refetch: refetchPurchaseOrder } = useQuery({
        queryKey: ['purchase-order', orderId],
        queryFn: () => materialApi.getPurchaseOrderById(orderId!),
        enabled: isEditMode && !!orderId,
        staleTime: 0, // Data luôn stale, không cache
        gcTime: 0, // Không giữ cache khi unmount
        refetchOnMount: true, // Luôn refetch khi mount
        refetchOnWindowFocus: false // Không refetch khi focus window
    })

    // Map purchase order data to form when data is loaded
    useEffect(() => {
        if (purchaseOrderData && isEditMode) {
            const data = purchaseOrderData as any // Type assertion để tránh lỗi type
            // Set invoice number
            setInvoiceNumber(data.orderCode || '')

            // Set invoice date
            if (data.orderDate) {
                const date = new Date(data.orderDate * 1000) // Convert timestamp to Date
                setInvoiceDate(formatDateValue(date))
                setInvoiceDateDisplay(formatDateDisplay(date))
            }

            // Set supplier
            setSelectedSupplier(String(data.supplierId || ''))

            // Map products
            if (data.purchaseDetails && data.purchaseDetails.length > 0) {
                const mappedProducts: Product[] = data.purchaseDetails
                    .filter((detail: any) => detail.isActived !== 2) // Chỉ lấy sản phẩm chưa bị xóa
                    .map((detail: any) => ({
                        id: String(detail.id),
                        code: detail.proCode || '',
                        category: detail.typName || '',
                        name: detail.proName || '',
                        quantity: String(detail.odQuantity || ''),
                        unit: detail.untName || '',
                        price: String(detail.odImportPrice || ''),
                        taxValues: String(detail.taxValues !== undefined ? detail.taxValues : '8'),
                        originalId: detail.id,
                        isNew: false,
                        isDeleted: false
                    }))

                if (mappedProducts.length > 0) {
                    setProducts(mappedProducts)
                    setOriginalProducts(JSON.parse(JSON.stringify(mappedProducts))) // Deep copy
                }
            }
        }
    }, [purchaseOrderData, isEditMode])

    // Tạo mã ngẫu nhiên dễ nhớ (VD: A123, X099)
    const generateUniqueCode = () => {
        const prefixes = 'ABCDEFGHJKLMNPQRSTUVWXYZ' // Bỏ I, O để tránh nhầm lẫn với số 1, 0
        const existingCodes = new Set(products.map((p) => p.code))

        let attempts = 0
        while (attempts < 1000) {
            const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
            const number = Math.floor(Math.random() * 999) + 1
            const newCode = `${prefix}${String(number).padStart(3, '0')}`

            if (!existingCodes.has(newCode)) return newCode
            attempts++
        }
        return String(Date.now()).slice(-4) // Fallback nếu quá đen
    }

    // Format số tiền theo định dạng Việt Nam (2.000.000)
    const formatPrice = (value: string): string => {
        const numericValue = value.replace(/\D/g, '')
        if (!numericValue) return ''
        const num = Number(numericValue)
        // Giới hạn max 9999999
        const limitedNum = Math.min(num, 9999999)
        return limitedNum.toLocaleString('vi-VN')
    }

    // Parse số tiền về dạng số thuần
    const parsePrice = (value: string): string => {
        return value.replace(/\D/g, '')
    }

    // Validate và format số lượng - chỉ số, max 9999999
    const formatQuantity = (value: string): string => {
        const numericValue = value.replace(/\D/g, '')
        if (!numericValue) return ''
        const num = Number(numericValue)
        // Giới hạn max 9999999
        const limitedNum = Math.min(num, 9999999)
        return String(limitedNum)
    }

    // Parse số lượng về dạng số thuần
    const parseQuantity = (value: string): string => {
        return value.replace(/\D/g, '')
    }

    // Format date to dd/mm/yyyy
    const formatDateDisplay = (date: Date | undefined): string => {
        if (!date) return ''
        return date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        })
    }

    // Format date to yyyy-mm-dd for storage
    const formatDateValue = (date: Date | undefined): string => {
        if (!date) return ''
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
    }

    // Parse date string (dd/mm/yyyy) to Date object
    const parseDateString = (dateStr: string): Date | undefined => {
        if (!dateStr) return undefined
        const parts = dateStr.split('/')
        if (parts.length !== 3) return undefined

        const day = parseInt(parts[0] as string, 10)
        const month = parseInt(parts[1] as string, 10) - 1 // Month is 0-based
        const year = parseInt(parts[2] as string, 10)

        const date = new Date(year, month, day)

        // Validate date values
        if (date.getDate() !== day || date.getMonth() !== month || date.getFullYear() !== year || year < 1900 || year > 2100) {
            return undefined
        }

        return date
    }

    // Auto-format date input as user types
    const handleDateInputChange = (value: string): string => {
        // Only allow numbers and /
        const filtered = value.replace(/[^0-9/]/g, '')

        // Limit to 10 characters (dd/mm/yyyy)
        let formatted = filtered.substring(0, 10)

        // Auto-add slashes
        if (formatted.length > 2 && formatted.charAt(2) !== '/') {
            formatted = formatted.substring(0, 2) + '/' + formatted.substring(2)
        }
        if (formatted.length > 5 && formatted.charAt(5) !== '/') {
            formatted = formatted.substring(0, 5) + '/' + formatted.substring(5)
        }

        // Remove double slashes
        formatted = formatted.replace(/\/\//g, '/')

        return formatted
    }

    // Cập nhật sản phẩm
    const updateProduct = useCallback((rowIndex: number, field: string, value: string) => {
        setProducts((prev) => {
            const newProducts = [...prev]
            // Xử lý giá trị theo từng loại field
            let finalValue = value
            if (field === 'price') {
                finalValue = parsePrice(value)
                // Giới hạn max 9999999
                const num = Number(finalValue) || 0
                finalValue = String(Math.min(num, 9999999))
            } else if (field === 'quantity') {
                finalValue = parseQuantity(value)
                // Giới hạn max 9999999
                const num = Number(finalValue) || 0
                finalValue = String(Math.min(num, 9999999))
            } else if (field === 'taxValues') {
                // Chỉ cho phép số
                finalValue = value.replace(/\D/g, '')
                // Giới hạn max 100
                const num = Number(finalValue)
                if (num > 100) finalValue = '100'
            }

            // Cập nhật field hiện tại
            const currentProduct = newProducts[rowIndex]
            newProducts[rowIndex] = {
                ...currentProduct,
                [field]: finalValue,
                // Đánh dấu là sản phẩm mới nếu chưa có originalId
                isNew: !currentProduct.originalId && !currentProduct.isNew ? true : currentProduct.isNew
            }

            // Bỏ logic tự động tạo mã từ tên - mã sẽ tự gen hoặc người dùng tự nhập

            return newProducts
        })
    }, [])

    // Xử lý keyboard navigation
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent, rowIndex: number, col: number) => {
            const columns = ['code', 'category', 'name', 'quantity', 'unit', 'price', 'taxValues']

            // Arrow key navigation
            if (e.key === 'ArrowRight') {
                e.preventDefault()
                if (col < columns.length - 1) {
                    setFocusedCell({ row: rowIndex, col: col + 1 })
                }
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault()
                if (col > 0) {
                    setFocusedCell({ row: rowIndex, col: col - 1 })
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                if (rowIndex < products.length - 1) {
                    setFocusedCell({ row: rowIndex + 1, col })
                }
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                if (rowIndex > 0) {
                    setFocusedCell({ row: rowIndex - 1, col })
                }
            } else if (e.key === 'Tab') {
                e.preventDefault()
                if (col < columns.length - 1) {
                    setFocusedCell({ row: rowIndex, col: col + 1 })
                } else {
                    setFocusedCell({ row: rowIndex, col: col })
                }
            } else if (e.key === 'Enter') {
                e.preventDefault()
                if (col === columns.length - 1) {
                    setProducts((prev) => {
                        const currentProduct = prev[rowIndex]
                        const newProduct: Product = {
                            id: String(Date.now()),
                            code: generateUniqueCode(),
                            category: currentProduct.category || '',
                            name: '',
                            quantity: '',
                            unit: currentProduct.unit || '',
                            price: currentProduct.price || '',
                            taxValues: currentProduct.taxValues || '8',
                            isNew: true,
                            isDeleted: false
                        }
                        return [...prev, newProduct]
                    })
                    setTimeout(() => {
                        setFocusedCell({ row: rowIndex + 1, col: 2 })
                    }, 0)
                } else {
                    setFocusedCell({ row: rowIndex, col: col + 1 })
                }
            }
        },
        [generateUniqueCode, products.length]
    )

    // Tự gen mã cho sản phẩm đầu tiên nếu chưa có mã (chỉ khi không phải edit mode)
    useEffect(() => {
        if (!isEditMode && products.length > 0 && products[0] && !products[0].code) {
            const existingCodes = new Set(products.map((p) => p.code).filter(Boolean))
            const prefixes = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
            let attempts = 0
            let newCode = ''
            while (attempts < 1000) {
                const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
                const number = Math.floor(Math.random() * 999) + 1
                newCode = `${prefix}${String(number).padStart(3, '0')}`
                if (!existingCodes.has(newCode)) break
                attempts++
            }
            if (!newCode) newCode = String(Date.now()).slice(-4)

            setProducts((prev) => {
                const newProducts = [...prev]
                if (newProducts[0] && !newProducts[0].code) {
                    newProducts[0] = {
                        ...newProducts[0],
                        code: newCode
                    }
                }
                return newProducts
            })
        }
    }, [isEditMode, products.length])

    // Auto-focus vào ô được chỉ định - đặt con trỏ ở cuối text thay vì select
    useEffect(() => {
        const key = `${focusedCell.row}-${focusedCell.col}`
        const input = inputRefs.current[key]
        if (input) {
            input.focus()
            // Đặt con trỏ ở cuối text thay vì select toàn bộ
            const length = input.value.length
            input.setSelectionRange(length, length)
        }
    }, [focusedCell])

    // Keyboard navigation cho invoice fields
    const handleInvoiceNumberKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === 'Tab') {
            e.preventDefault()
            invoiceDateRef.current?.focus()
        }
    }

    const handleInvoiceDateKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            // Focus vào supplier select trigger
            const selectTrigger = document.querySelector('[data-slot="select-trigger"]') as HTMLElement
            selectTrigger?.focus()
        }
    }

    // Khi supplier được chọn, tự động focus vào ô đầu tiên của bảng
    useEffect(() => {
        if (selectedSupplier && invoiceNumber && invoiceDate) {
            setTimeout(() => {
                setFocusedCell({ row: 0, col: 2 }) // Focus vào cột "name" của dòng đầu
            }, 100)
        }
    }, [selectedSupplier, invoiceNumber, invoiceDate])

    // Xóa sản phẩm
    const deleteProduct = useCallback(
        (rowIndex: number) => {
            setProducts((prev) => {
                const productToDelete = prev[rowIndex]

                // Nếu là sản phẩm mới (chưa có originalId), xóa hẳn
                if (productToDelete.isNew || !productToDelete.originalId) {
                    // Nếu chỉ còn 1 sản phẩm, reset về trạng thái ban đầu
                    if (prev.length === 1) {
                        return [
                            {
                                id: generateUniqueCode(),
                                code: generateUniqueCode(),
                                category: '',
                                name: '',
                                quantity: '',
                                unit: '',
                                price: '',
                                taxValues: '8',
                                isNew: false,
                                isDeleted: false
                            }
                        ]
                    }
                    // Xóa sản phẩm tại vị trí rowIndex
                    return prev.filter((_, index) => index !== rowIndex)
                } else {
                    // Nếu là sản phẩm đã có trong DB, đánh dấu là đã xóa
                    const newProducts = [...prev]
                    newProducts[rowIndex] = {
                        ...productToDelete,
                        isDeleted: true
                    }
                    return newProducts
                }
            })
        },
        [generateUniqueCode]
    )

    // Mutation để tạo purchase order
    const createPurchaseOrderMutation = useMutation({
        mutationFn: materialApi.createPurchaseOrder,
        onSuccess: () => {
            toastSuccess({ keyLang: 'Tạo đơn nhập hàng thành công' })
            navigate('/crm/materials')
        },
        onError: () => {
            toastError({ keyLang: 'Tạo đơn nhập hàng thất bại' })
        }
    })

    // Mutation để cập nhật purchase order
    const updatePurchaseOrderMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => materialApi.updatePurchaseOrder(id, data),
        onSuccess: () => {
            toastSuccess({ keyLang: 'Cập nhật đơn nhập hàng thành công' })
            queryClient.invalidateQueries({ queryKey: ['purchase-order'] })
            navigate('/crm/materials')
        },
        onError: () => {
            toastError({ keyLang: 'Cập nhật đơn nhập hàng thất bại' })
        }
    })

    // Hàm so sánh sản phẩm có thay đổi không
    const hasProductChanged = (current: Product, original: Product | undefined): boolean => {
        if (!original) return true // Sản phẩm mới
        return (
            current.code !== original.code ||
            current.category !== original.category ||
            current.name !== original.name ||
            current.quantity !== original.quantity ||
            current.unit !== original.unit ||
            current.price !== original.price
        )
    }

    // Lưu sản phẩm
    const handleSave = () => {
        if (!invoiceNumber) {
            setErrorMessage('Vui lòng nhập số hóa đơn')
            invoiceNumberRef.current?.focus()
            return
        }
        if (!invoiceDate) {
            if (invoiceDateDisplay) {
                setErrorMessage('Ngày lập hóa đơn không hợp lệ')
            } else {
                setErrorMessage('Vui lòng nhập ngày lập hóa đơn')
            }
            invoiceDateRef.current?.focus()
            return
        }
        if (!selectedSupplier) {
            setErrorMessage('Vui lòng chọn nhà cung cấp')
            return
        }

        const validProducts = products.filter((p) => !p.isDeleted && p.name.trim() !== '')
        if (validProducts.length === 0) {
            setErrorMessage('Vui lòng nhập ít nhất một sản phẩm')
            return
        }

        // Clear error message if validation passes
        setErrorMessage('')

        // Chuyển đổi ngày sang timestamp (seconds, không phải milliseconds)
        const orderDateTimestamp = Math.floor(new Date(invoiceDate).getTime() / 1000)

        // Tính tổng tiền từ tất cả sản phẩm
        let ordTotalPayment = 0

        if (isEditMode && orderId) {
            // EDIT MODE: Chỉ gửi những sản phẩm thay đổi
            const updatePurchaseDetails: any[] = []

            // Tính tổng tiền từ tất cả sản phẩm hiện tại (không bao gồm sản phẩm đã xóa)
            products.forEach((product) => {
                if (!product.isDeleted && product.name.trim() !== '') {
                    const quantity = Number(product.quantity) || 0
                    const odImportPrice = Number(parsePrice(product.price)) || 0
                    const odDiscountPrice = 0 // Mặc định 0
                    const odTotal = quantity * (odImportPrice - odDiscountPrice) // Công thức đúng
                    const taxValues = Number(product.taxValues) || 0
                    const taxAmount = (odTotal * taxValues) / 100
                    const odTotalAmount = odTotal + taxAmount
                    ordTotalPayment += odTotalAmount
                }
            })

            // Xử lý sản phẩm đã xóa (isActived = 2)
            products.forEach((product) => {
                if (product.isDeleted && product.originalId) {
                    const quantity = Number(product.quantity) || 0
                    const odImportPrice = Number(parsePrice(product.price)) || 0
                    const odDiscountPrice = 0
                    const odTotal = quantity * (odImportPrice - odDiscountPrice) // Công thức đúng
                    const taxValues = Number(product.taxValues) || 0
                    const taxAmount = (odTotal * taxValues) / 100
                    const odTotalAmount = odTotal + taxAmount

                    updatePurchaseDetails.push({
                        detailId: product.originalId,
                        orderId: orderId,
                        productId: 0,
                        odQuantity: quantity,
                        odImportPrice: odImportPrice,
                        odDiscountPrice: odDiscountPrice,
                        proCode: product.code || '',
                        proName: product.name || '',
                        typName: product.category || '',
                        untName: product.unit || '',
                        odTotal: odTotal,
                        taxValues: taxValues,
                        taxAmount: taxAmount,
                        odTotalAmount: odTotalAmount,
                        isActived: 2 // Đánh dấu đã xóa
                    })
                }
            })

            // Xử lý sản phẩm mới hoặc đã thay đổi
            validProducts.forEach((product) => {
                const originalProduct = originalProducts.find((p) => p.originalId === product.originalId)

                // Chỉ gửi nếu là sản phẩm mới hoặc đã thay đổi
                if (product.isNew || hasProductChanged(product, originalProduct)) {
                    const quantity = Number(product.quantity) || 0
                    const odImportPrice = Number(parsePrice(product.price)) || 0
                    const odDiscountPrice = 0
                    const odTotal = quantity * (odImportPrice - odDiscountPrice) // Công thức đúng
                    const taxValues = Number(product.taxValues) || 0
                    const taxAmount = (odTotal * taxValues) / 100
                    const odTotalAmount = odTotal + taxAmount

                    updatePurchaseDetails.push({
                        detailId: product.originalId || 0, // 0 nếu là sản phẩm mới
                        orderId: orderId,
                        productId: 0,
                        odQuantity: quantity,
                        odImportPrice: odImportPrice,
                        odDiscountPrice: odDiscountPrice,
                        proCode: product.code || '',
                        proName: product.name || '',
                        typName: product.category || '',
                        untName: product.unit || '',
                        odTotal: odTotal,
                        taxValues: taxValues,
                        taxAmount: taxAmount,
                        odTotalAmount: odTotalAmount,
                        isActived: product.isDeleted ? 2 : 1
                    })
                }
            })

            const payload = {
                supplierId: Number(selectedSupplier),
                orderDate: orderDateTimestamp,
                payMedId: 1,
                ordShippingCost: 0,
                ordDiscountPayment: 0,
                taxId: 0,
                ordTotalPayment: ordTotalPayment,
                ordPaySupplier: 0,
                ordInvoice: true,
                ordContract: true,
                employeeId: info?.employeeId || info?.id || 1,
                ordNote: 'Không có ghi chú',
                isActived: 1,
                orderCode: invoiceNumber,
                insertPurchaseDetails: updatePurchaseDetails // API dùng insertPurchaseDetails cho cả update
            }

            console.log('=== PAYLOAD UPDATE TRƯỚC KHI GỌI API ===')
            console.log(JSON.stringify(payload, null, 2))
            console.log('==========================================')

            updatePurchaseOrderMutation.mutate({ id: orderId, data: payload })
        } else {
            // CREATE MODE: Gửi tất cả sản phẩm
            const insertPurchaseDetails = validProducts.map((product) => {
                const quantity = Number(product.quantity) || 0
                const odImportPrice = Number(parsePrice(product.price)) || 0
                const odDiscountPrice = 0
                const odTotal = quantity * (odImportPrice - odDiscountPrice) // Công thức đúng
                const taxValues = Number(product.taxValues) || 0
                const taxAmount = (odTotal * taxValues) / 100
                const odTotalAmount = odTotal + taxAmount

                ordTotalPayment += odTotalAmount

                return {
                    orderId: 0,
                    productId: 0,
                    odQuantity: quantity,
                    odImportPrice: odImportPrice,
                    odDiscountPrice: odDiscountPrice,
                    proCode: product.code || '',
                    proName: product.name || '',
                    typName: product.category || '',
                    untName: product.unit || '',
                    odTotal: odTotal,
                    taxValues: taxValues,
                    taxAmount: taxAmount,
                    odTotalAmount: odTotalAmount,
                    isActived: 1
                }
            })

            const payload = {
                supplierId: Number(selectedSupplier),
                orderDate: orderDateTimestamp,
                payMedId: 1,
                ordShippingCost: 0,
                ordDiscountPayment: 0,
                taxId: 0,
                ordTotalPayment: ordTotalPayment,
                ordPaySupplier: 0,
                ordInvoice: true,
                ordContract: true,
                employeeId: info?.employeeId || info?.id || 1,
                ordNote: 'Không có ghi chú',
                isActived: 1,
                orderCode: invoiceNumber,
                insertPurchaseDetails: insertPurchaseDetails
            }

            console.log('=== PAYLOAD CREATE TRƯỚC KHI GỌI API ===')
            console.log(JSON.stringify(payload, null, 2))
            console.log('========================================')

            createPurchaseOrderMutation.mutate(payload)
        }
    }

    // Reset form
    const handleReset = () => {
        if (isEditMode) {
            // Nếu đang ở edit mode, navigate về trang list
            navigate('/crm/materials')
        } else {
            setInvoiceNumber('')
            setInvoiceDate('')
            setInvoiceDateDisplay('')
            setSelectedSupplier('')
            // Tự gen mã mới khi reset
            const newCode = generateUniqueCode()
            setProducts([
                {
                    id: '1',
                    code: newCode,
                    category: '',
                    name: '',
                    quantity: '',
                    unit: '',
                    price: '',
                    taxValues: '8',
                    isNew: false,
                    isDeleted: false
                }
            ])
            setOriginalProducts([])
            setFocusedCell({ row: 0, col: 2 })
        }
    }

    // Hàm thêm dòng mới tại vị trí hiện tại
    const addRowAtCurrentPosition = useCallback(() => {
        const currentRow = focusedCell.row
        setProducts((prev) => {
            const currentProduct = prev[currentRow]
            const newProduct: Product = {
                id: String(Date.now()),
                code: generateUniqueCode(),
                category: currentProduct?.category || '',
                name: '',
                quantity: '',
                unit: currentProduct?.unit || '',
                price: currentProduct?.price || '',
                taxValues: currentProduct?.taxValues || '8',
                isNew: true,
                isDeleted: false
            }
            // Chèn dòng mới ngay sau dòng hiện tại
            const newProducts = [...prev]
            newProducts.splice(currentRow + 1, 0, newProduct)
            return newProducts
        })
        // Focus vào dòng mới vừa tạo
        setTimeout(() => {
            setFocusedCell({ row: currentRow + 1, col: 2 })
        }, 0)
    }, [focusedCell.row, generateUniqueCode])

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement
            const isInputField = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'

            // F9 để lưu
            if (e.key === 'F9') {
                e.preventDefault()
                handleSave()
                return
            }
            // F12 để hủy và back về list
            if (e.key === 'F12') {
                e.preventDefault()
                handleReset()
                return
            }

            // Chỉ xử lý Alt + và Alt - khi đang focus vào bảng (input trong bảng)
            if (isInputField && invoiceNumber && invoiceDate && selectedSupplier) {
                // Alt + để thêm dòng mới
                if (e.altKey && (e.key === '+' || e.key === '=' || e.code === 'Equal')) {
                    e.preventDefault()
                    e.stopPropagation()
                    addRowAtCurrentPosition()
                    return
                }
                // Alt - để xóa dòng hiện tại
                if (e.altKey && (e.key === '-' || e.key === '_' || e.code === 'Minus')) {
                    e.preventDefault()
                    e.stopPropagation()
                    deleteProduct(focusedCell.row)
                    // Focus vào dòng trước đó hoặc dòng đầu tiên
                    setTimeout(() => {
                        const newRow = Math.max(0, Math.min(focusedCell.row, products.length - 2))
                        setFocusedCell({ row: newRow, col: focusedCell.col })
                    }, 0)
                    return
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown, true) // Use capture phase
        return () => window.removeEventListener('keydown', handleKeyDown, true)
    }, [
        invoiceNumber,
        invoiceDate,
        selectedSupplier,
        products,
        focusedCell,
        addRowAtCurrentPosition,
        deleteProduct,
        handleSave,
        handleReset
    ])

    // Auto-focus supplier search when dropdown opens
    useEffect(() => {
        if (isSupplierDropdownOpen && supplierSearchRef.current) {
            setTimeout(() => {
                supplierSearchRef.current?.focus()
            }, 100)
        }
    }, [isSupplierDropdownOpen])

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className='ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full'>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-8 bg-[#f9f9f9] dark:bg-[#1E1E1E] overflow-y-auto'>
                <div className='max-w-[1600px] mx-auto'>
                    {/* Header với title và action buttons */}
                    <div className='flex items-center justify-between mb-2'>
                        <Breadcrumb
                            paths={[t('Quản lý vật liệu'), isEditMode ? t('Sửa đơn nhập hàng') : t('Nhập nguyên vật liệu')]}
                        />
                        <div className='flex items-center gap-3'>
                            <CustomButton
                                onClick={handleReset}
                                size='sm'
                                color='error'
                                mode='soft'
                                className='flex rounded p-0'
                                style={{ alignItems: 'normal' }}
                                title='Nhấn F12 để hủy'
                            >
                                <span className='flex items-center justify-center pl-2.5 pr-2.5 md:pr-0'>Hủy</span>
                                <span className='bg-red-100 rounded-r-sm text-red-500 text-[13px] items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex'>
                                    F12
                                </span>
                            </CustomButton>
                            <Button
                                onClick={handleSave}
                                size='sm'
                                className='flex rounded p-0 bg-primary hover:bg-primary/90'
                                style={{ alignItems: 'normal' }}
                                title='Nhấn F9 để lưu'
                            >
                                <span className='flex items-center justify-center pl-2.5 text-white pr-2.5 md:pr-0'>Lưu</span>
                                <span className='bg-[#4170ff] rounded-r-sm text-white text-[13px] items-center justify-center py-0 pr-2.5 pl-2 hidden md:flex'>
                                    F9
                                </span>
                            </Button>
                        </div>
                    </div>

                    {/* Thông tin hóa đơn */}
                    <div className='mb-3 p-3 border rounded bg-white dark:bg-[#18181b]'>
                        <h2 className='text-sm uppercase text-gray-600 font-semibold mb-3'>Thông tin hóa đơn</h2>
                        {/* Alert thông báo lỗi */}
                        {errorMessage && (
                            <div className='mb-3 p-3 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-start gap-2'>
                                <AlertCircle className='h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0' />
                                <div className='flex-1'>
                                    <p className='text-sm text-red-800 dark:text-red-200'>{errorMessage}</p>
                                </div>
                                <button
                                    onClick={() => setErrorMessage('')}
                                    className='text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 flex-shrink-0'
                                    aria-label='Đóng thông báo'
                                >
                                    <X className='h-4 w-4' />
                                </button>
                            </div>
                        )}
                        <div className='flex items-center gap-4'>
                            {/* Số hóa đơn */}
                            <div className='flex items-center gap-2'>
                                <label className='text-sm text-gray-600 font-medium whitespace-nowrap'>
                                    Số hóa đơn <span className='text-red-500'>*</span>
                                </label>
                                <Input
                                    ref={invoiceNumberRef}
                                    type='text'
                                    value={invoiceNumber}
                                    onChange={(e) => {
                                        setInvoiceNumber(e.target.value)
                                        if (errorMessage && e.target.value) {
                                            setErrorMessage('')
                                        }
                                    }}
                                    onKeyDown={handleInvoiceNumberKeyDown}
                                    placeholder='Nhập số hóa đơn...'
                                    className='w-40 h-8 rounded'
                                    autoFocus
                                />
                            </div>

                            {/* Ngày hóa đơn */}
                            <div className='flex items-center gap-2'>
                                <label className='text-sm text-gray-600 font-medium whitespace-nowrap'>
                                    Ngày lâp HĐ <span className='text-red-500'>*</span>
                                </label>
                                <Popover>
                                    <div className='relative'>
                                        <Input
                                            ref={invoiceDateRef}
                                            type='text'
                                            value={invoiceDateDisplay}
                                            placeholder='dd/mm/yyyy'
                                            className='w-36 h-8 rounded pr-10'
                                            onChange={(e) => {
                                                const formatted = handleDateInputChange(e.target.value)
                                                setInvoiceDateDisplay(formatted)

                                                const parsedDate = parseDateString(formatted)
                                                if (parsedDate) {
                                                    setInvoiceDate(formatDateValue(parsedDate))
                                                    if (errorMessage && formatted) {
                                                        setErrorMessage('')
                                                    }
                                                } else {
                                                    // Nếu ngày không hợp lệ hoặc rỗng, reset invoiceDate về rỗng
                                                    setInvoiceDate('')
                                                }
                                            }}
                                            onKeyDown={handleInvoiceDateKeyDown}
                                        />
                                        <PopoverTrigger asChild>
                                            <Button
                                                type='button'
                                                variant='ghost'
                                                size='icon'
                                                className='absolute right-0 top-0 h-full px-3'
                                            >
                                                <CalendarIcon className='h-4 w-4' />
                                            </Button>
                                        </PopoverTrigger>
                                    </div>
                                    <PopoverContent className='w-auto p-0' align='start'>
                                        <Calendar
                                            mode='single'
                                            selected={invoiceDate ? new Date(invoiceDate) : undefined}
                                            onSelect={(date) => {
                                                if (date) {
                                                    setInvoiceDate(formatDateValue(date))
                                                    setInvoiceDateDisplay(formatDateDisplay(date))
                                                } else {
                                                    setInvoiceDate('')
                                                    setInvoiceDateDisplay('')
                                                }
                                            }}
                                            initialFocus
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Nhà cung cấp */}
                            <div className='flex items-center gap-2 flex-1'>
                                <label className='text-sm text-gray-600 font-medium whitespace-nowrap'>
                                    NCC <span className='text-red-500'>*</span>
                                </label>
                                <div className='flex gap-2 flex-1'>
                                    <Select
                                        value={selectedSupplier}
                                        onValueChange={(value) => {
                                            setSelectedSupplier(value)
                                            if (errorMessage && value) {
                                                setErrorMessage('')
                                            }
                                        }}
                                        onOpenChange={(open) => {
                                            setIsSupplierDropdownOpen(open)
                                            if (!open) {
                                                setSupplierSearchKeyword('')
                                            }
                                        }}
                                    >
                                        <SelectTrigger className='w-full h-8! rounded'>
                                            <SelectValue placeholder='Chọn nhà cung cấp...' />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {/* Search Input */}
                                            <div className='p-2 border-b sticky top-0 bg-white dark:bg-[#18181b] z-10'>
                                                <div className='relative'>
                                                    <SearchIcon className='absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground' />
                                                    <Input
                                                        ref={supplierSearchRef}
                                                        placeholder='Tìm nhà cung cấp...'
                                                        value={supplierSearchKeyword}
                                                        onChange={(e) => setSupplierSearchKeyword(e.target.value)}
                                                        className='h-7 pl-7 text-xs'
                                                        onClick={(e) => e.stopPropagation()}
                                                        onKeyDown={(e) => {
                                                            // Allow arrow down to move to list
                                                            if (e.key === 'ArrowDown') {
                                                                // Let the default behavior handle moving to the first item
                                                                return
                                                            }
                                                            // Prevent other keys from closing dropdown
                                                            e.stopPropagation()
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Supplier List */}
                                            <div className='max-h-[200px] overflow-y-auto'>
                                                {isLoadingSuppliers ? (
                                                    <SelectItem value='loading' disabled>
                                                        Đang tải...
                                                    </SelectItem>
                                                ) : (
                                                    (() => {
                                                        const filteredSuppliers = suppliers.filter((supplier: SupplierResType) =>
                                                            supplier.name
                                                                .toLowerCase()
                                                                .includes(supplierSearchKeyword.toLowerCase())
                                                        )

                                                        return filteredSuppliers.length > 0 ? (
                                                            filteredSuppliers.map((supplier: SupplierResType) => (
                                                                <SelectItem key={supplier.id} value={String(supplier.id)}>
                                                                    {supplier.name}
                                                                </SelectItem>
                                                            ))
                                                        ) : (
                                                            <div className='p-2 text-xs text-muted-foreground text-center'>
                                                                Không tìm thấy nhà cung cấp
                                                            </div>
                                                        )
                                                    })()
                                                )}
                                            </div>
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        type='button'
                                        variant='outline'
                                        size='icon'
                                        className='h-8 rounded'
                                        onClick={() => setIsAddSupplierOpen(true)}
                                        title='Thêm nhà cung cấp mới'
                                    >
                                        <Plus className='h-4 w-4' />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bảng nhập liệu hoặc thông báo */}
                    {!invoiceNumber || !invoiceDate || !selectedSupplier ? (
                        <div className='border rounded p-8 bg-white dark:bg-[#18181b] text-center'>
                            <div className='max-w-md mx-auto'>
                                <div className='mb-4'>
                                    <svg
                                        className='mx-auto h-12 w-12 text-gray-400'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                                        />
                                    </svg>
                                </div>
                                <h3 className='text-lg font-semibold text-gray-500 dark:text-gray-100 mb-2'>
                                    Vui lòng nhập đầy đủ thông tin hóa đơn
                                </h3>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className='border rounded overflow-hidden mb-3 bg-white dark:bg-[#18181b]'>
                                <Table className='text-sm'>
                                    <TableHeader>
                                        <TableRow className='bg-gray-100 border-b border-gray-300'>
                                            <TableHead className='w-24 font-bold border-r border-gray-300'>Mã hàng hóa</TableHead>
                                            <TableHead className='w-40 font-bold border-r border-gray-300'>
                                                Tên phân loại
                                            </TableHead>
                                            <TableHead className='font-bold border-r border-gray-300'>Tên hàng hóa</TableHead>
                                            <TableHead className='w-14 font-bold border-r border-gray-300'>SL</TableHead>
                                            <TableHead className='w-20 font-bold border-r border-gray-300'>ĐVT</TableHead>
                                            <TableHead className='w-40 font-bold border-r border-gray-300'>Đơn Giá</TableHead>
                                            <TableHead className='w-20 font-bold border-r border-gray-300'>VAT %</TableHead>
                                            <TableHead className='w-28 font-bold text-right border-r border-gray-300'>
                                                Tổng
                                            </TableHead>
                                            <TableHead className='w-16 text-center font-bold'>Xóa</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {products.map((product, rowIndex) => {
                                            const columns = ['code', 'category', 'name', 'quantity', 'unit', 'price', 'taxValues']
                                            const isDeleted = product.isDeleted
                                            return (
                                                <TableRow
                                                    key={product.id}
                                                    className={`border-b border-gray-200 hover:bg-transparent ${isDeleted ? 'opacity-50 bg-gray-100 dark:bg-gray-800' : ''}`}
                                                >
                                                    {columns.map((col, colIndex) => {
                                                        const isFocused =
                                                            focusedCell.row === rowIndex && focusedCell.col === colIndex
                                                        const refKey = `${rowIndex}-${colIndex}`

                                                        return (
                                                            <TableCell key={refKey} className='p-0 border-r border-gray-200'>
                                                                <Input
                                                                    ref={(el) => {
                                                                        inputRefs.current[refKey] = el
                                                                    }}
                                                                    type='text'
                                                                    defaultValue={
                                                                        col === 'price'
                                                                            ? formatPrice(
                                                                                  String(product[col as keyof Product] || '')
                                                                              )
                                                                            : String(product[col as keyof Product] || '')
                                                                    }
                                                                    onBlur={(e) => updateProduct(rowIndex, col, e.target.value)}
                                                                    onChange={(e) => {
                                                                        if (col === 'price') {
                                                                            // Chỉ cho phép số và format
                                                                            const formatted = formatPrice(e.target.value)
                                                                            e.target.value = formatted
                                                                        } else if (col === 'quantity') {
                                                                            // Chỉ cho phép số, không format (giữ nguyên số)
                                                                            const formatted = formatQuantity(e.target.value)
                                                                            e.target.value = formatted
                                                                        }
                                                                    }}
                                                                    onKeyPress={(e) => {
                                                                        // Chặn nhập chữ cho quantity và price
                                                                        if (
                                                                            (col === 'quantity' ||
                                                                                col === 'price' ||
                                                                                col === 'taxValues') &&
                                                                            !/[0-9]/.test(e.key) &&
                                                                            e.key !== 'Backspace' &&
                                                                            e.key !== 'Delete' &&
                                                                            e.key !== 'ArrowLeft' &&
                                                                            e.key !== 'ArrowRight' &&
                                                                            e.key !== 'Tab' &&
                                                                            e.key !== 'Enter'
                                                                        ) {
                                                                            e.preventDefault()
                                                                        }
                                                                    }}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter' || e.key === 'Tab') {
                                                                            // Cập nhật giá trị trước khi chuyển ô
                                                                            updateProduct(rowIndex, col, e.currentTarget.value)
                                                                        }
                                                                        handleKeyDown(e, rowIndex, colIndex)
                                                                    }}
                                                                    onFocus={() =>
                                                                        setFocusedCell({ row: rowIndex, col: colIndex })
                                                                    }
                                                                    disabled={isDeleted}
                                                                    className={`border-0 rounded-none focus:ring-0! focus:bg-blue-50 dark:focus:bg-black ${
                                                                        isFocused && !isDeleted ? 'bg-blue-50' : ''
                                                                    } ${isDeleted ? 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed' : ''}`}
                                                                />
                                                            </TableCell>
                                                        )
                                                    })}
                                                    {/* Cột tổng - chỉ hiển thị số lượng × giá (không tính thuế) */}
                                                    <TableCell className='p-0 text-right border-r border-gray-200'>
                                                        <div className='px-2 py-1 font-semibold text-primary'>
                                                            {(() => {
                                                                const quantity = Number(product.quantity) || 0
                                                                const odImportPrice = Number(parsePrice(product.price)) || 0
                                                                // Tổng hiển thị = số lượng × giá (không tính thuế)
                                                                const displayTotal = quantity * odImportPrice
                                                                return displayTotal.toLocaleString('vi-VN', {
                                                                    style: 'currency',
                                                                    currency: 'VND'
                                                                })
                                                            })()}
                                                        </div>
                                                    </TableCell>
                                                    {/* Cột xóa */}
                                                    <TableCell className='p-0 text-center'>
                                                        <Button
                                                            variant='ghost'
                                                            size='sm'
                                                            onClick={() => deleteProduct(rowIndex)}
                                                            className='h-8 w-8 p-0 text-gray-400 hover:bg-blue-50 hover:text-red-600'
                                                            title='Xóa dòng này'
                                                        >
                                                            <Trash2 className='h-4 w-4' />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                        {/* Dòng tổng cộng */}
                                        <TableRow className='bg-gray-50 dark:bg-gray-900 border-t-2 border-gray-400 font-bold'>
                                            <TableCell colSpan={3} className='p-2 text-right font-bold'>
                                                TỔNG CỘNG:
                                            </TableCell>
                                            <TableCell className='p-2 text-center border-r border-gray-200'>
                                                {(() => {
                                                    const totalQuantity = products
                                                        .filter((p) => !p.isDeleted)
                                                        .reduce((sum, p) => sum + (Number(p.quantity) || 0), 0)
                                                    return totalQuantity.toLocaleString('vi-VN')
                                                })()}
                                            </TableCell>
                                            <TableCell className='p-2 border-r border-gray-200'></TableCell>
                                            <TableCell className='p-2 border-r border-gray-200'></TableCell>
                                            <TableCell className='p-2 border-r border-gray-200'></TableCell>
                                            <TableCell className='p-2 text-right border-r border-gray-200 font-semibold text-primary'>
                                                {(() => {
                                                    const totalDisplay = products
                                                        .filter((p) => !p.isDeleted)
                                                        .reduce((sum, p) => {
                                                            const quantity = Number(p.quantity) || 0
                                                            const price = Number(parsePrice(p.price)) || 0
                                                            return sum + quantity * price
                                                        }, 0)
                                                    return totalDisplay.toLocaleString('vi-VN', {
                                                        style: 'currency',
                                                        currency: 'VND'
                                                    })
                                                })()}
                                            </TableCell>
                                            <TableCell className='p-2'></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Thông tin hướng dẫn */}
                            <div className='bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded p-2 mb-3'>
                                <p className='text-xs text-blue-900 dark:text-blue-100'>
                                    <strong>Hướng dẫn sử dụng:</strong> Sử dụng <strong>Tab/Enter</strong> để chuyển sang ô tiếp
                                    theo, <strong>phím mũi tên (↑ ↓ ← →)</strong> để di chuyển tự do giữa các ô. Khi nhấn Enter ở
                                    ô cuối cùng, dòng mới sẽ được thêm vào và focus sẽ chuyển đến cột "Tên". Các trường Phân Loại,
                                    ĐVT, Đơn Giá sẽ tự động lấy giá trị từ dòng trên. Sử dụng <strong>Alt +</strong> để thêm dòng
                                    mới tại vị trí hiện tại, <strong>Alt -</strong> để xóa dòng hiện tại.
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </Main>

            {/* Dialog thêm nhà cung cấp */}
            <Dialog open={isAddSupplierOpen} onOpenChange={setIsAddSupplierOpen}>
                <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
                    <DialogHeader>
                        <DialogTitle>Thêm nhà cung cấp mới</DialogTitle>
                    </DialogHeader>
                    <SupplierForm
                        onClose={() => {
                            setIsAddSupplierOpen(false)
                            refetchSuppliers()
                        }}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
