import { useRef, forwardRef, useImperativeHandle, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Input } from '~/shadcn/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'
import { generalDepartmentApi } from '~/features/category/cate-general-departments/cate-general-department.api'
import { customerServiceCatalogApi } from '~/features/customers/defines/cr-service-catalog/cr-service-catalog.api'
import PriceCol from '~/features/pricing/_components/price-col'
import { toastSuccess, toastError } from '~/libs/toast.lib'

interface CustomServiceData {
    servPid: number // 0 if not selected
    servTypeId: number
    servCode: string
    servName: string
    testMethodId: number
    defineUnitId: number
    defineLodId: number
    taxId: number
    departmentId: number // 0 if not selected
    servDescription: string
    servOrder: number
    isActived: number
    servPrice: number
    servModeId: number
}

interface AddCustomServiceProps {
    sampleCount: number
    servTypeId?: string // Service type from parent form
    onAdd: (service: CustomServiceData, id?: number) => void
    onCancel?: () => void
}

export interface AddCustomServiceHandle {
    save: () => void
    cancel: () => void
    isPending: () => boolean
}

export const AddCustomService = forwardRef<AddCustomServiceHandle, AddCustomServiceProps>(
    ({ sampleCount, servTypeId, onAdd, onCancel }, ref) => {
        const queryClient = useQueryClient()
        // Use refs instead of state to avoid re-renders
        const serviceNameRef = useRef<HTMLInputElement>(null)
        const departmentIdRef = useRef<string>('0')
        const servPidRef = useRef<string>('0')
        const unitPriceRef = useRef<number>(0)

        // Fetch departments
        const { data: departmentOptions } = useQuery({
            queryKey: ['department-options'],
            queryFn: () => generalDepartmentApi.getAll(true),
            select: (data) => [...data.map((item) => ({ value: item.id, label: item.departmentName }))]
        })

        // Fetch service groups (parent services only - servPid = 0)
        const { data: serviceGroupOptions } = useQuery({
            queryKey: ['service-group-options'],
            queryFn: () => customerServiceCatalogApi.getAll({ isActived: 1 }),
            select: (data) => [
                ...data
                    .filter((item) => !item.servPid || item.servPid === 0) // Only parent services
                    .map((item) => ({ value: item.id, label: item.servName }))
            ]
        })

        // Mutation to create service
        const createServiceMutation = useMutation({
            mutationFn: customerServiceCatalogApi.create,
            onSuccess: (data) => {
                console.log('data create service', data)
                toastSuccess({ keyLang: 'Thêm chỉ tiêu mới thành công!' })
                queryClient.invalidateQueries({ queryKey: ['service-tree-all'] })
            }
        })

        const handleSave = useCallback(() => {
            // Read values from refs only when saving
            const serviceName = serviceNameRef.current?.value.trim() || ''
            const departmentId = Number(departmentIdRef.current)
            const servPid = Number(servPidRef.current)
            const unitPrice = unitPriceRef.current

            // Validation
            if (!serviceName) {
                toastError({ keyLang: 'Vui lòng nhập tên chỉ tiêu' })
                return
            }

            if (unitPrice <= 0) {
                toastError({ keyLang: 'Vui lòng nhập đơn giá' })
                return
            }

            // Build full payload
            const payload: CustomServiceData = {
                servPid: servPid || 0,
                servTypeId: servTypeId ? Number(servTypeId) : 0,
                servCode: '', // Empty string as per requirement
                servName: serviceName,
                testMethodId: 0,
                defineUnitId: 0,
                defineLodId: 0,
                taxId: 1, // Default
                departmentId: departmentId || 0,
                servDescription: '', // Empty string
                servOrder: 0,
                servModeId: 1,
                isActived: 1, // Active by default
                servPrice: unitPrice
            }

            console.log('=== CUSTOM SERVICE PAYLOAD ===')
            console.log(JSON.stringify(payload, null, 2))
            console.log('Sample Count (for quantity):', sampleCount)
            console.log('===============================')

            // Call API
            createServiceMutation.mutate(payload, {
                onSuccess: (res: any) => {
                    const newId = res?.data?.id
                    onAdd(payload, newId)

                    // Reset form
                    if (serviceNameRef.current) serviceNameRef.current.value = ''
                    departmentIdRef.current = '0'
                    servPidRef.current = '0'
                    unitPriceRef.current = 0
                }
            })
        }, [servTypeId, sampleCount, onAdd, createServiceMutation])

        const handleCancel = useCallback(() => {
            // Reset form
            if (serviceNameRef.current) serviceNameRef.current.value = ''
            departmentIdRef.current = '0'
            servPidRef.current = '0'
            unitPriceRef.current = 0
            onCancel?.()
        }, [onCancel])

        useEffect(() => {
            const handleKeyDown = (e: KeyboardEvent) => {
                // Shift + F9: Save
                if (e.shiftKey && e.key === 'F9') {
                    e.preventDefault()
                    e.stopPropagation()
                    console.log('Shift + F9 pressed - Saving')
                    handleSave()
                }
                // Shift + F12: Cancel
                if (e.shiftKey && e.key === 'F12') {
                    e.preventDefault()
                    e.stopPropagation()
                    console.log('Shift + F12 pressed - Canceling')
                    handleCancel()
                }
            }

            window.addEventListener('keydown', handleKeyDown)
            return () => window.removeEventListener('keydown', handleKeyDown)
        }, [handleSave, handleCancel])

        // Expose methods to parent component
        useImperativeHandle(ref, () => ({
            save: handleSave,
            cancel: handleCancel,
            isPending: () => createServiceMutation.isPending
        }))

        return (
            <div className='px-3 py-3 border-t bg-gray-50 border-blue-400'>
                <div className=' font-semibold text-gray-700 mb-2'>Thêm chỉ tiêu mới</div>
                <div className='flex gap-2 items-end'>
                    {/* Service Name - 40% width */}
                    <div className='w-[40%]'>
                        <label className='text-xs text-gray-600 mb-1 block'>
                            Tên chỉ tiêu <span className='text-red-500'>*</span>
                        </label>
                        <Input
                            ref={serviceNameRef}
                            autoFocus
                            placeholder='Nhập tên chỉ tiêu'
                            defaultValue=''
                            className='h-8 text-xs rounded'
                        />
                    </div>

                    {/* Department (Optional) - flex-1 */}
                    <div className='flex-1'>
                        <label className='text-xs text-gray-600 mb-1 block'>Phòng ban</label>
                        <Select
                            defaultValue='0'
                            onValueChange={(val) => {
                                departmentIdRef.current = val
                            }}
                        >
                            <SelectTrigger className='text-xs h-8! rounded'>
                                <SelectValue placeholder='Chọn phòng ban (tùy chọn)' />
                            </SelectTrigger>
                            <SelectContent className='w-full'>
                                <SelectItem value='0'>-- Không chọn --</SelectItem>
                                {departmentOptions?.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value.toString()}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Service Group (Optional) - flex-1 */}
                    {/* <div className='flex-1'>
                        <label className='text-xs text-gray-600 mb-1 block'>Nhóm chỉ tiêu</label>
                        <Select
                            defaultValue='0'
                            onValueChange={(val) => {
                                servPidRef.current = val
                            }}
                        >
                            <SelectTrigger className='text-xs h-8! rounded'>
                                <SelectValue placeholder='Chọn nhóm (tùy chọn)' />
                            </SelectTrigger>
                            <SelectContent className='w-full'>
                                <SelectItem value='0'>-- Không chọn --</SelectItem>
                                {serviceGroupOptions?.map((opt) => (
                                    <SelectItem key={opt.value} value={opt.value.toString()}>
                                        {opt.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div> */}

                    {/* Unit Price - flex-1 */}
                    <div className='flex-1'>
                        <label className='text-xs text-gray-600 mb-1 block'>
                            Đơn giá <span className='text-red-500'>*</span>
                        </label>
                        <PriceCol
                            initialPrice={0}
                            onChange={(val) => {
                                unitPriceRef.current = val
                            }}
                            className='h-8'
                        />
                    </div>
                </div>
            </div>
        )
    }
)

AddCustomService.displayName = 'AddCustomService'
