import type { ColumnDef } from '@tanstack/react-table'
import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cn } from '~/utils/cns'
import { Check, ChevronDown, Download, Edit, MoreVertical, PlusCircleIcon, MinusIcon, ChevronRight, Send, X } from 'lucide-react'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import LangText from '~/components/lang-text'
import { formatDate } from '~/utils/format'
import DebouceTextarea from '../../_componetns/debouce-textarea/debouce-textarea'
import { ACTIVE_STATUS_RETURN, ActiveStatusReturn } from '../../_componetns/status-actived/status-return'
import type { GetAllQuotationDetailByReturnResType } from '../return.type'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '~/shadcn/command'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { Checkbox } from '~/shadcn/checkbox'
import { Tabs, TabsList, TabsTrigger } from '~/shadcn/tabs'
import { useAuthStore } from '~/stores/auth.store'
import { useQuery } from '@tanstack/react-query'
import { employeeApi } from '~/features/hrm/employees/employee.api'
import RadioChipSelect from '../../_componetns/debouce-textarea/radio-chip-select'

// Type for Return Detail (Inner Table) - Bảng chi tiết kết quả
export type ReturnDetailType = {
    stt: number
    id?: number
    sampleCode: string // Mã số mẫu
    indicator: string // Chỉ tiêu
    method: string // Phương pháp
    result: string // Kết quả
    unit: string // Đơn vị
    lod: string // LOD
    note: string // Ghi chú
    methodOptions?: string // Các tùy chọn phương pháp
    unitOptions?: string // Các tùy chọn đơn vị
    lodOptions?: string // Các tùy chọn LOD
    // Các trường hỗ trợ ánh xạ API (Helpers for API Mapping)
    qdId?: number
    servicesId?: number
    performer?: string // Người thực hiện
    srtdUpdateDate?: number | null // Ngày cập nhật cuối
    srtdEmplUpdateId?: number
    emplUpdate?: any
    // Trạng thái dịch vụ
    isActived?: number
    departmentName?: string
    departmentId?: number
}

// Type for Return (Outer Table) - Phiếu trả kết quả
export type ReturnType = {
    id: number
    code: string
    quotationId: number
    dateInfo: string
    receivedDate: string
    details: ReturnDetailType[]
    receiptFileId?: number
    // Các trường bổ sung (Added Fields)
    version: string
    documentNo: string
    effectiveDate: string
    returnDate: string
    serviceQuotation: {
        id: number
        isActived: number
    }
}

// Thành phần chọn nhiều người thực hiện (PerformerMultiSelect)

const PerformerMultiSelect = ({
    value,
    groupedEmployees,
    onChange,
    disabled
}: {
    value: string | undefined
    groupedEmployees: Record<string, { id: number; name: string; employees: { value: string; label: string }[] }>
    onChange: (val: string) => void
    disabled: boolean
}) => {
    const [open, setOpen] = useState(false)
    const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>({})

    const allOptions = useMemo(() => Object.values(groupedEmployees).flatMap((g) => g.employees), [groupedEmployees])

    const [selectedIds, setSelectedIds] = useState<string[]>([])

    // Cập nhật local state khi prop value thay đổi
    useLayoutEffect(() => {
        setSelectedIds(
            value
                ? String(value)
                    .split(',')
                    .filter((id) => id.trim() !== '')
                : []
        )
    }, [value])

    const toggleId = useCallback(
        (id: string) => {
            const newIds = selectedIds.includes(id) ? selectedIds.filter((i) => i !== id) : [...selectedIds, id]
            setSelectedIds(newIds)
            onChange(newIds.join(','))
        },
        [selectedIds, onChange]
    )

    const toggleDept = useCallback(
        (_deptId: string, employees: { value: string }[]) => {
            const deptIds = employees.map((e) => e.value)
            const allDeptSelected = deptIds.every((id) => selectedIds.includes(id))

            let newIds: string[]
            if (allDeptSelected) {
                newIds = selectedIds.filter((id) => !deptIds.includes(id))
            } else {
                newIds = Array.from(new Set([...selectedIds, ...deptIds]))
            }
            setSelectedIds(newIds)
            onChange(newIds.join(','))
        },
        [selectedIds, onChange]
    )

    const toggleAll = useCallback(() => {
        let newIds: string[]
        if (selectedIds.length === allOptions.length) {
            newIds = []
        } else {
            newIds = allOptions.map((o) => o.value)
        }
        setSelectedIds(newIds)
        onChange(newIds.join(','))
    }, [selectedIds, allOptions, onChange])

    const isAllSelected = allOptions.length > 0 && selectedIds.length === allOptions.length
    const isAnySelected = selectedIds.length > 0 && !isAllSelected

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild disabled={disabled}>
                <div className='w-full h-full min-h-[32px] cursor-pointer flex items-center px-2 group/performer'>
                    <div className={cn('text-sm truncate max-w-full flex-1', !value && 'text-muted-foreground')}>
                        {selectedIds.length > 0
                            ? selectedIds.length <= 2
                                ? allOptions
                                    .filter((o) => selectedIds.includes(o.value))
                                    .map((o) => o.label)
                                    .join(', ')
                                : `${allOptions.find((o) => o.value === selectedIds[0])?.label} +${selectedIds.length - 1}`
                            : 'Chọn...'}
                    </div>
                    {!disabled && (
                        <ChevronDown className='size-4 opacity-0 group-hover/performer:opacity-50 transition-opacity' />
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className='w-[350px] p-0' align='end' onWheel={(e) => e.stopPropagation()}>
                <Command className='max-h-[450px]'>
                    <CommandInput placeholder='Tìm kiếm nhân viên...' className='h-9' />
                    <CommandList className='max-h-[400px] overflow-y-auto'>
                        <CommandEmpty>Không tìm thấy nhân viên</CommandEmpty>
                        <div className='p-2 border-b flex items-center gap-2 hover:bg-accent cursor-pointer' onClick={toggleAll}>
                            <div
                                className='flex items-center justify-center size-4 border rounded-[4px] border-primary transition-colors'
                                style={{ backgroundColor: isAllSelected || isAnySelected ? 'var(--primary)' : 'transparent' }}
                            >
                                {isAllSelected ? (
                                    <Check className='size-3 text-white' />
                                ) : isAnySelected ? (
                                    <MinusIcon className='size-3 text-white' />
                                ) : null}
                            </div>
                            <span className='text-sm font-semibold'>Chọn tất cả</span>
                        </div>
                        {Object.entries(groupedEmployees).map(([deptId, dept]) => {
                            const deptIds = dept.employees.map((e) => e.value)
                            const isDeptAllSelected = deptIds.length > 0 && deptIds.every((id) => selectedIds.includes(id))
                            const isDeptAnySelected = deptIds.some((id) => selectedIds.includes(id)) && !isDeptAllSelected
                            const isExpanded = expandedDepts[deptId] ?? true

                            return (
                                <div key={deptId} className='flex flex-col'>
                                    <div
                                        className='flex items-center gap-2 px-2 py-1.5 bg-gray-50/50 hover:bg-gray-100 group/dept transition-colors cursor-pointer'
                                        onClick={(e) => {
                                            if ((e.target as HTMLElement).closest('.dept-toggle')) return
                                            toggleDept(deptId, dept.employees)
                                        }}
                                    >
                                        <div
                                            className='flex items-center justify-center size-4 border rounded-[4px] border-primary transition-colors'
                                            style={{
                                                backgroundColor:
                                                    isDeptAllSelected || isDeptAnySelected ? 'var(--primary)' : 'transparent'
                                            }}
                                        >
                                            {isDeptAllSelected ? (
                                                <Check className='size-3 text-white' />
                                            ) : isDeptAnySelected ? (
                                                <MinusIcon className='size-3 text-white' />
                                            ) : null}
                                        </div>
                                        <span className='text-xs font-bold text-gray-500 uppercase flex-1'>{dept.name}</span>
                                        <button
                                            className='dept-toggle p-0.5 hover:bg-gray-200 rounded'
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                setExpandedDepts((prev) => ({ ...prev, [deptId]: !isExpanded }))
                                            }}
                                        >
                                            <ChevronDown
                                                className={cn('size-3 transition-transform', !isExpanded && '-rotate-90')}
                                            />
                                        </button>
                                    </div>
                                    {isExpanded &&
                                        dept.employees.map((opt) => (
                                            <CommandItem
                                                key={opt.value}
                                                onSelect={() => toggleId(opt.value)}
                                                className='flex items-center gap-2 ml-4'
                                            >
                                                <div
                                                    className={cn(
                                                        'flex items-center justify-center size-4 border rounded-[4px] border-primary transition-colors',
                                                        selectedIds.includes(opt.value) && 'bg-primary text-primary-foreground'
                                                    )}
                                                >
                                                    {selectedIds.includes(opt.value) && <Check className='size-3 text-white' />}
                                                </div>
                                                <span className='flex-1'>{opt.label}</span>
                                            </CommandItem>
                                        ))}
                                </div>
                            )
                        })}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}

interface ReturnDetailRowProps {
    detail: ReturnDetailType
    index: number
    isEdit: boolean
    isSelected: boolean
    onToggleSelect: (index: number, checked: boolean) => void
    onUpdateField?: (index: number, field: keyof ReturnDetailType, value: any) => void
    groupedEmployees?: Record<string, { id: number; name: string; employees: { value: string; label: string }[] }>
    isEmployeeRoute?: boolean
    isApproveRoute?: boolean
}

const ReturnDetailRow = memo(
    ({
        detail,
        index,
        isEdit = false,
        isSelected,
        onToggleSelect,
        onUpdateField,
        groupedEmployees = {},
        isEmployeeRoute = false,
        isApproveRoute = false
    }: ReturnDetailRowProps) => {
        const cellClass = isEdit
            ? 'w-full min-h-[32px] px-2 py-1 text-sm border-none shadow-none focus-visible:ring-1 focus-visible:ring-blue-500 bg-transparent'
            : 'w-full h-full border-none shadow-none rounded-none px-2 py-1.5 text-sm bg-transparent focus-visible:ring-0 text-gray-700'

        const cellStyle = isEdit
            ? {}
            : {
                border: 'none',
                boxShadow: 'none',
                background: 'transparent'
            }

        const handleChange = (field: keyof ReturnDetailType, value: any) => {
            onUpdateField?.(index, field, value)
        }

        const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                const form = e.currentTarget.form
                if (!form) return
                const elements = Array.from(form.elements) as HTMLElement[]
                const currentIndex = elements.indexOf(e.currentTarget)
                if (currentIndex > -1) {
                    const nextElement = elements.find(
                        (el, i) =>
                            i > currentIndex && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && !(el as any).readOnly
                    )
                    if (nextElement) {
                        nextElement.focus()
                    }
                }
            }
        }

        // Badge trạng thái dịch vụ
        const statusBadge = detail.isActived != null ? (
            <div style={{ marginTop: '4px' }} className={cn(
                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 mt-0.5',
                detail.isActived === 3 && 'bg-orange-100 text-orange-700',
                detail.isActived === 5 && 'bg-green-100 text-green-700',
                detail.isActived === 4 && 'bg-red-100 text-red-700',
                detail.isActived === 1 && 'bg-blue-100 text-blue-700'
            )}>
                {detail.isActived === 3 ? 'Chờ duyệt' : detail.isActived === 5 ? 'Đã duyệt' : detail.isActived === 4 ? 'Từ chối' : 'Mới'}
            </div>
        ) : null

        return (
            <tr className={cn('bg-white last:border-b-0 group align-top', isSelected && 'bg-blue-50/60')}>
                {/* Checkbox: chỉ hiển thị ở testing-results (isEmployeeRoute) hoặc approve-results (isApproveRoute) */}
                {(isEmployeeRoute || isApproveRoute) && (
                    <td className='px-2 py-1 text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 bg-white'>
                        <div className='flex justify-center pt-1.5'>
                            <Checkbox checked={isSelected} onCheckedChange={(checked) => onToggleSelect(index, !!checked)} />
                        </div>
                    </td>
                )}
                <td className='px-2 py-1 text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                    {index + 1}
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 font-medium text-gray-700 p-0 align-top'>
                    <DebouceTextarea
                        defaultValue={detail.sampleCode}
                        readOnly={true}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('sampleCode', v)}
                    />
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <div className='flex flex-col gap-0.5 p-1'>
                        <div className='flex items-start gap-1 flex-wrap'>
                            {statusBadge}
                            <DebouceTextarea
                                defaultValue={detail.indicator}
                                readOnly={!isEdit}
                                style={cellStyle}
                                className={cn(cellClass, 'flex-1 min-w-0')}
                                onChange={(v) => handleChange('indicator', v)}
                                onKeyDown={handleKeyDown}
                            />
                        </div>
                    </div>
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <RadioChipSelect
                        optionsValue={detail.methodOptions || ''}
                        selectedValue={detail.method || ''}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cn(cellClass, 'border-none flex-wrap')}
                        onChange={(v) => handleChange('method', v)}
                    />
                </td>

                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <RadioChipSelect
                        optionsValue={detail.unitOptions || ''}
                        selectedValue={detail.unit || ''}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cn(cellClass, 'border-none flex-wrap')}
                        onChange={(v) => handleChange('unit', v)}
                    />
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <RadioChipSelect
                        optionsValue={detail.lodOptions || ''}
                        selectedValue={detail.lod || ''}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cn(cellClass, 'border-none flex-wrap')}
                        onChange={(v) => handleChange('lod', v)}
                    />
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <DebouceTextarea
                        defaultValue={detail.result}
                        // readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('result', v)}
                        onKeyDown={handleKeyDown}
                    />
                </td>

                {!isEmployeeRoute && (
                    <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-middle'>
                        <PerformerMultiSelect
                            disabled={!isEdit}
                            value={detail.performer}
                            groupedEmployees={groupedEmployees}
                            onChange={(v) => handleChange('performer', v)}
                        />
                    </td>
                )}
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                    <DebouceTextarea
                        defaultValue={detail.note}
                        // readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('note', v)}
                        onKeyDown={handleKeyDown}
                    />
                </td>
                {!isEmployeeRoute && (
                    <td className='border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'>
                        <div className='flex items-center justify-center h-full px-2 py-1.5 text-sm text-blue-600'>
                            {detail?.srtdUpdateDate && detail.srtdUpdateDate > 0
                                ? `${formatDate(Number(detail?.srtdUpdateDate), true)}(${detail?.emplUpdate?.empFirstName + ' ' + detail?.emplUpdate?.empLastName})`
                                : 'Chưa có kết quả'}
                        </div>
                    </td>
                )}
            </tr>
        )
    }
)

// Component for Inner Table - Chi tiết kết quả
export const ReturnDetailsTable = ({
    details,
    isEdit = false,
    onUpdateField,
    onUpdateItemsPerformer,
    onSendToManager,
    onApproveSelected,
    onRejectSelected
}: {
    details: ReturnDetailType[]
    isEdit?: boolean
    onUpdateField?: (index: number, field: keyof ReturnDetailType, value: any) => void
    onUpdateItemsPerformer?: (indices: number[], value: string) => void
    onSendToManager?: (indices: number[]) => void
    onApproveSelected?: (indices: number[]) => void
    onRejectSelected?: (indices: number[]) => void
}) => {
    const tableRef = useRef<HTMLTableElement>(null)
    const [selectedRows, setSelectedRows] = useState<number[]>([])
    const [statusFilter, setStatusFilter] = useState<string>('ALL')
    const { info } = useAuthStore()
    const isEmployeeRoute = location.pathname.includes('/labs/returns/testing-results')
    const isApproveRoute = location.pathname.includes('/labs/returns/approve-results')

    const filteredDetails = useMemo(() => {
        return details
            .map((d, index) => ({ detail: d, originalIndex: index }))
            .filter(({ detail: d }) => statusFilter === 'ALL' || String(d.isActived) === statusFilter)
    }, [details, statusFilter])

    const toggleSelectAll = useCallback(
        (checked: boolean) => {
            if (checked) {
                const newSelected = [...selectedRows]
                filteredDetails.forEach(({ originalIndex }) => {
                    if (!newSelected.includes(originalIndex)) newSelected.push(originalIndex)
                })
                setSelectedRows(newSelected)
            } else {
                const filteredIndices = filteredDetails.map(d => d.originalIndex)
                setSelectedRows(prev => prev.filter(i => !filteredIndices.includes(i)))
            }
        },
        [filteredDetails, selectedRows]
    )

    const toggleSelectRow = useCallback((index: number, checked: boolean) => {
        if (checked) {
            setSelectedRows((prev) => [...prev, index])
        } else {
            setSelectedRows((prev) => prev.filter((i) => i !== index))
        }
    }, [])

    const handleApplyPerformer = useCallback(
        (performerId: string) => {
            if (onUpdateItemsPerformer && selectedRows.length > 0) {
                onUpdateItemsPerformer(selectedRows, performerId)
            }
        },
        [onUpdateItemsPerformer, selectedRows]
    )

    // console.log('info?.employeeCompanyDepartment', info?.employeeCompanyDepartment)

    // Xử lý lấy nhân viên
    const { data: employeesData } = useQuery({
        queryKey: ['employees'],
        queryFn: () =>
            employeeApi.getAll({
                companyId: info?.companyId,
                departmentId: info?.empCode === 'erp.nimda' ? undefined : info?.employeeCompanyDepartment[0]?.departmentId,
                pageSize: 100,
                pageNumber: 1
            }),
        enabled: !!info?.companyId && (info?.empCode === 'erp.nimda' || !!info?.employeeCompanyDepartment[0]?.departmentId)
    })

    console.log('employeesData', employeesData)

    const groupedEmployees = useMemo(() => {
        const groups: Record<string, { id: number; name: string; employees: { value: string; label: string }[] }> = {}
        const userDeptId = info?.employeeCompanyDepartment?.[0]?.departmentId

        employeesData?.items?.forEach((e) => {
            const depts = e?.employeeCompanyDepartment || []
            if (depts.length === 0) {
                // Chỉ hiển thị 'Khác' nếu là admin (nimda)
                if (info?.empCode === 'erp.nimda') {
                    const unknownKey = 'unknown'
                    if (!groups[unknownKey]) {
                        groups[unknownKey] = { id: 0, name: 'Khác', employees: [] }
                    }
                    groups[unknownKey].employees.push({
                        value: String(e.id),
                        label: e.empFirstName + ' ' + e.empLastName
                    })
                }
            } else {
                depts.forEach((d) => {
                    // QUAN TRỌNG: Nếu không phải admin, chỉ hiển thị group của phòng ban mình quản lý (Nếu có dùng cho phân quyền sâu hơn)
                    if (info?.empCode !== 'erp.nimda' && d.departmentId !== userDeptId) return

                    if (!groups[d.departmentId]) {
                        groups[d.departmentId] = { id: d.departmentId, name: d.departmentName, employees: [] }
                    }
                    groups[d.departmentId].employees.push({
                        value: String(e.id),
                        label: e.empFirstName + ' ' + e.empLastName
                    })
                })
            }
        })
        return groups
    }, [employeesData, info])

    console.log('details', details)

    return (
        <div className=' bg-white rounded-none dark:bg-zinc-900 dark:border-zinc-800'>
            {/* Tabs cho trạng thái */}
            <div className='p-2 border-b border-gray-300 bg-gray-50/50 flex items-center justify-between'>
                <Tabs value={statusFilter} onValueChange={setStatusFilter} className='w-full max-w-2xl'>
                    <TabsList className='grid w-full grid-cols-5 bg-gray-200/50'>
                        <TabsTrigger value='ALL'>Tất cả ({details.length})</TabsTrigger>
                        <TabsTrigger value='1'>Mới ({details.filter(d => d.isActived === 1).length})</TabsTrigger>
                        <TabsTrigger value='3'>Chờ duyệt ({details.filter(d => d.isActived === 3).length})</TabsTrigger>
                        <TabsTrigger value='5'>Đã duyệt ({details.filter(d => d.isActived === 5).length})</TabsTrigger>
                        <TabsTrigger value='4'>Từ chối ({details.filter(d => d.isActived === 4).length})</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            <div className='rounded-none border-t border-x border-b border-gray-300 relative'>
                <table className='w-full text-sm border-collapse' ref={tableRef}>
                    <thead className='bg-blue-50 sticky top-0 z-20 shadow-sm'>
                        <tr>
                            {/* Checkbox header: chỉ hiển thị ở testing-results hoặc approve-results */}
                            {(isEmployeeRoute || isApproveRoute) && (
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[40px] whitespace-nowrap bg-blue-50'>
                                    <div className='flex justify-center'>
                                        <Checkbox
                                            checked={filteredDetails.length > 0 && filteredDetails.every(({ originalIndex }) => selectedRows.includes(originalIndex))}
                                            onCheckedChange={(checked) => toggleSelectAll(!!checked)}
                                        />
                                    </div>
                                </th>
                            )}
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[50px] whitespace-nowrap bg-blue-50'>
                                STT
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[120px] whitespace-nowrap bg-blue-50'>
                                Mã số mẫu
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 min-w-[300px] whitespace-nowrap bg-blue-50'>
                                Chỉ tiêu
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 bg-blue-50'>
                                Phương pháp
                            </th>

                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[80px] whitespace-nowrap bg-blue-50'>
                                Đơn vị
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[80px] whitespace-nowrap bg-blue-50'>
                                LOD
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 bg-blue-50'>
                                Kết quả
                            </th>

                            {!isEmployeeRoute && (
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 whitespace-nowrap bg-blue-50 min-w-[150px]'>
                                    Người thực hiện
                                </th>
                            )}
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 bg-blue-50'>
                                Ghi chú
                            </th>
                            {!isEmployeeRoute && (
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-b border-gray-300 whitespace-nowrap bg-blue-50 min-w-[150px]'>
                                    Cập nhật cuối
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDetails.length > 0 ? (
                            filteredDetails.map(({ detail, originalIndex }) => (
                                <ReturnDetailRow
                                    key={originalIndex}
                                    detail={detail}
                                    index={originalIndex}
                                    isEdit={!!isEdit}
                                    isSelected={selectedRows.includes(originalIndex)}
                                    onToggleSelect={toggleSelectRow}
                                    onUpdateField={onUpdateField}
                                    groupedEmployees={groupedEmployees}
                                    isEmployeeRoute={isEmployeeRoute}
                                    isApproveRoute={isApproveRoute}
                                />
                            ))
                        ) : (
                            <tr>
                                <td colSpan={11} className='text-center py-4 text-gray-500'>
                                    Không có dữ liệu
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            {selectedRows.length > 0 && (
                <div className='sticky bottom-4 mx-auto w-fit z-50 animate-in fade-in slide-in-from-bottom-4'>
                    <div className='bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 shadow-xl rounded-full px-6 py-2 flex items-center gap-4'>
                        <span className='text-sm font-medium text-gray-600 dark:text-gray-300 whitespace-nowrap'>
                            Đã chọn <span className='text-primary font-bold'>{selectedRows.length}</span> dòng
                        </span>
                        <div className='h-4 w-[1px] bg-gray-200 dark:bg-zinc-700' />

                        {/* Testing-results: Gửi button */}
                        {isEmployeeRoute && (
                            <>
                                {onSendToManager && (
                                    <CustomButton
                                        size='sm'
                                        mode='solid'
                                        color='primary'
                                        className='h-8 px-4 rounded-full gap-1.5'
                                        onClick={() => onSendToManager(selectedRows)}
                                    >
                                        <Send className='size-3.5' />
                                        Gửi
                                    </CustomButton>
                                )}
                            </>
                        )}

                        {/* Approve-results: Performer picker + nút Duyệt và Từ chối */}
                        {isApproveRoute && (
                            <>
                                {onApproveSelected && (
                                    <CustomButton
                                        size='sm'
                                        mode='solid'
                                        color='success'
                                        className='h-8 px-4 rounded-full gap-1.5'
                                        onClick={() => onApproveSelected(selectedRows)}
                                    >
                                        <Check className='size-3.5' />
                                        Duyệt
                                    </CustomButton>
                                )}
                                {onRejectSelected && (
                                    <CustomButton
                                        size='sm'
                                        mode='solid'
                                        color='error'
                                        className='h-8 px-4 rounded-full gap-1.5'
                                        onClick={() => onRejectSelected(selectedRows)}
                                    >
                                        <X className='size-3.5' />
                                        Từ chối
                                    </CustomButton>
                                )}
                            </>
                        )}

                        {/* Non-route: performer picker (fallback) */}
                        {!isEmployeeRoute && !isApproveRoute && isEdit && (
                            <div className='flex items-center gap-2'>
                                <div className='text-sm text-gray-500'>
                                    {info?.empCode !== 'erp.nimda' && (
                                        <p className='text-blue-600 font-semibold'>
                                            {info?.employeeCompanyDepartment[0]?.departmentName}
                                        </p>
                                    )}
                                </div>
                                <div className='min-w-[200px]'>
                                    <PerformerMultiSelect
                                        disabled={false}
                                        value={''}
                                        groupedEmployees={groupedEmployees}
                                        onChange={handleApplyPerformer}
                                    />
                                </div>
                            </div>
                        )}

                        <div className='h-4 w-[1px] bg-gray-200 dark:bg-zinc-700' />
                        <CustomButton
                            size='sm'
                            mode='text'
                            color='error'
                            className='h-8 px-2 rounded-full hover:bg-red-50'
                            onClick={() => setSelectedRows([])}
                        >
                            Hủy chọn
                        </CustomButton>
                    </div>
                </div>
            )}
        </div>
    )
}

export const getColumns = (
    onEdit: (id: number) => void,
    onView: (id: number) => void,
    onApprove: (id: number) => void,
    onDownLoad?: (id: number, uploadFileId?: number) => void,
    onDownLoadResult?: (quotationId: number, uploadFileId?: number) => void
): ColumnDef<ReturnType>[] => [
        {
            id: 'expander',
            header: () => null,
            cell: ({ row }) => (
                <div className='flex justify-center'>
                    <button className='p-1 hover:bg-gray-100 rounded-full transition-colors' onClick={row.getToggleExpandedHandler()}>
                        {row.getIsExpanded() ? (
                            <ChevronDown className='size-5 text-primary' />
                        ) : (
                            <ChevronRight className='size-5 text-gray-400' />
                        )}
                    </button>
                </div>
            ),
            size: 40
        },
        {
            id: 'stt',
            header: 'STT',
            cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
            size: 50
        },
        {
            accessorKey: 'code',
            header: 'Số/Code',
            cell: ({ row }) => <div className='font-semibold text-primary'>{row.original?.code}</div>
        },
        {
            accessorKey: 'dateInfo',
            header: 'Ngày lập',
            cell: ({ row }) => <div className='font-medium wrap-break-word whitespace-normal'>{row.getValue('dateInfo')}</div>
        },
        {
            accessorKey: 'returnDate',
            header: 'Ngày trả kết quả',
            cell: ({ row }) => <div className='text-gray-700'>{row.getValue('returnDate') ? row.getValue('returnDate') : '--'}</div>
        },
        // {
        //     accessorKey: 'totalService',
        //     header: 'Tổng chỉ tiêu',
        //     cell: ({ row }) => {
        //         return <div className='text-green-700'>{`${row.original.details.length} chỉ tiêu`}</div>
        //     }
        // },
        // {
        //     accessorKey: 'documentNo',
        //     header: 'Số tài liệu',
        //     cell: ({ row }) => <div className='text-gray-700'>{row.getValue('documentNo') ? row.getValue('documentNo') : '--'}</div>
        // },
        // {
        //     accessorKey: 'version',
        //     header: 'Lần ban hành',
        //     cell: ({ row }) => (
        //         <div className='text-gray-700 text-center'>{row.getValue('version') ? row.getValue('version') : '--'}</div>
        //     )
        // },
        // {
        //     accessorKey: 'effectiveDate',
        //     header: 'Ngày hiệu lực',
        //     cell: ({ row }) => (
        //         <div className='text-gray-700'>{row.getValue('effectiveDate') ? row.getValue('effectiveDate') : '--'}</div>
        //     )
        // },
        {
            accessorKey: 'status',
            header: 'Trạng thái',
            cell: ({ row }) => <ActiveStatusReturn status={(row?.original as any)?.isActived} />
        },
        {
            id: 'actions',
            header: () => (
                <div className='text-center'>
                    <LangText langKey='ERP_DIA_ACTION' />
                </div>
            ),
            cell: ({ row }) => {
                // Kiểm tra route kết quả cuối cùng nếu cần sử dụng logic riêng biệt (isResultsFinalRoute)
                return (
                    <div className='flex justify-center'>
                        <CustomDropdownMenu>
                            <CustomDropdownMenuTrigger asChild>
                                <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                    <MoreVertical className='size-4' />
                                </CustomButton>
                            </CustomDropdownMenuTrigger>
                            <CustomDropdownMenuContent align='end' className='rounded border border-blue-400'>
                                <CustomDropdownMenuItem onClick={() => onEdit(row?.original?.quotationId)}>
                                    <div className='flex items-center gap-2 cursor-pointer text-teal-600'>
                                        <Edit className='size-4 text-teal-600' />
                                        <span className='text-teal-600'>Xử lý phiếu chuyển kết quả</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                <CustomDropdownMenuItem onClick={() => onView(row?.original?.quotationId)}>
                                    <div className='flex items-center gap-2 cursor-pointer text-blue-600'>
                                        <PlusCircleIcon className='size-4 text-blue-600' />
                                        <span className='text-blue-600'>Xem chi tiết</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                <CustomDropdownMenuItem onClick={() => onApprove(row?.original?.quotationId)}>
                                    <div className='flex items-center gap-2 cursor-pointer text-green-600'>
                                        <Check className='size-4 text-green-600' />
                                        <span className='text-green-600'>Duyệt phiếu chuyển kết quả</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                <CustomDropdownMenuItem asChild>
                                    <div
                                        className='flex items-center gap-2 cursor-pointer'
                                        onClick={() => onDownLoad?.(row?.original?.quotationId, row?.original?.quotationFileId)}
                                    >
                                        <Download className='size-4 text-primary' />
                                        <span className='text-primary'>Tải xuống phiếu chuyển kết quả</span>
                                    </div>
                                </CustomDropdownMenuItem>

                                {(row?.original as any)?.isActived === ACTIVE_STATUS_RETURN.APPROVED && (
                                    <CustomDropdownMenuItem asChild>
                                        <div
                                            className='flex items-center gap-2 cursor-pointer'
                                            onClick={() =>
                                                onDownLoadResult?.(row?.original?.quotationId, row?.original?.quotationFileId)
                                            }
                                        >
                                            <Download className='size-4 text-green-600' />
                                            <span className='text-green-600'>Tải xuống phiếu kết quả</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                )}

                                {/* {row?.original?.isActived === ACTIVE_STATUS_RETURN.WAITING_APPROVE && (
                                <CustomDropdownMenuItem onClick={() => onApprove(row.original.id)}>
                                    <div className='flex items-center gap-2 cursor-pointer'>
                                        <CheckCircle className='size-4 text-green-600' />
                                        <span className='text-green-600'>Duyệt phiếu chuyển kết quả</span>
                                    </div>
                                </CustomDropdownMenuItem>
                            )} */}

                                {/* <CustomDropdownMenuSeparator />

                            <CustomDropdownMenuItem
                                onClick={(e) => {
                                    e.stopPropagation()
                                }}
                            >
                                <div className='flex items-center gap-2 text-destructive'>
                                    <Trash2Icon className='size-4 mr-2 text-destructive' />
                                    Xóa phiếu kết quả
                                </div>
                            </CustomDropdownMenuItem> */}
                            </CustomDropdownMenuContent>
                        </CustomDropdownMenu>
                    </div>
                )
            }
        }
    ]

export const getWaitingColumns = (onCreate: (id: number) => void): ColumnDef<GetAllQuotationDetailByReturnResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
        size: 50
    },

    {
        accessorKey: 'quotationDate',
        header: 'Ngày nhận',
        cell: ({ row }) => (
            <div className='text-gray-700'>{row.original.quotationDate ? formatDate(row.original.quotationDate) : '--'}</div>
        )
    },
    {
        accessorKey: 'stApprovedDate',
        header: 'Ngày duyệt',
        cell: ({ row }) => (
            <div className='text-gray-700'>
                {row.original.sampleTransfers?.[0]?.approvedDate
                    ? formatDate(row.original.sampleTransfers?.[0]?.approvedDate)
                    : '--'}
            </div>
        )
    },
    {
        accessorKey: 'status',
        header: 'Trạng thái',
        cell: ({ row }) => {
            return <ActiveStatusReturn status={(row?.original as any)?.isActived} />
        }
    },
    {
        id: 'actions',
        header: () => (
            <div className='text-center'>
                <LangText langKey='ERP_DIA_ACTION' />
            </div>
        ),
        cell: ({ row }) => {
            return (
                <div className='flex justify-center'>
                    <CustomButton
                        color='primary'
                        size='sm'
                        className='bg-green-50 text-green-600 gap-1 hover:bg-green-100 hover:text-green-700'
                        onClick={() => onCreate(row.original.sampleReceipts?.[0]?.quotationId)}
                    >
                        <PlusCircleIcon className='size-4' />
                        Tạo phiếu chuyển kết quả
                    </CustomButton>
                </div>
            )
        }
    }
]
