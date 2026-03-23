import type { ColumnDef } from '@tanstack/react-table'
import {
    CheckCircle,
    ChevronDown,
    ChevronRight,
    Download,
    Edit,
    Eye,
    FileCog,
    FileEdit,
    FileText,
    MoreVertical,
    PlusCircleIcon
} from 'lucide-react'
import { CustomFilterDropdown } from '~/components/customs/cus-dropdown-menu'
import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CustomButton } from '~/components/customs/cus-button'
import {
    CustomDropdownMenu,
    CustomDropdownMenuContent,
    CustomDropdownMenuItem,
    CustomDropdownMenuSeparator,
    CustomDropdownMenuTrigger
} from '~/components/customs/cus-dropdown-menu'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import { Input } from '~/shadcn/input'
import { Checkbox } from '~/shadcn/checkbox'
import { useAuthStore } from '~/stores/auth.store'
import { formatDate } from '~/utils/format'
import DebouceTextarea from '../../_componetns/debouce-textarea/debouce-textarea'
import { ACTIVE_STATUS_TRANSFER, ActiveStatusTransfer } from '../../_componetns/status-actived/status-transfers'
import type { GetAllQuotationBySampleTransferResType } from '../transfer.type'
import { cn } from '~/utils/cns'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'
import { useQuery } from '@tanstack/react-query'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'

// Type for Transfer Detail (Inner Table)
export type TransferDetailType = {
    stt: number
    id: number
    receivedDate: string
    returnDate: string
    sampleCode: string
    sampleName: string
    analysisIndicator: string
    analysisMethod: string
    sampleStatus: string
    sampleQuantity: string
    labFeedback: string
    storageCondition: string
    // Helpers for API Mapping
    sampleDetailId?: number
    servicesId?: number
    departmentId?: number
    sampleReturnDetails?: any[]
}

// Type for Transfer (Outer Table)
// Type for Transfer (Outer Table)
export type TransferType = {
    id: number
    quotationId: number
    stCreatedAt: number
    stdocumentNo: string | null
    stVersion: string | null
    stEffectiveDate: number
    isActived: number
    sampleTransferDetails: any[]
    serviceQuotation: {
        id: number
        isActived: number
    }
    // Allow for potential legacy or mapped fields
    [key: string]: any
}

// Helper for Date Input with Masking
const DateInput = ({
    value,
    readOnly,
    className,
    onChange
}: {
    value?: string
    readOnly?: boolean
    className?: string
    onChange?: (value: string) => void
}) => {
    const handleDateInput = (e: React.FormEvent<HTMLInputElement>) => {
        if (readOnly) return
        const input = e.currentTarget
        let v = input.value.replace(/\D/g, '')
        if (v.length > 8) v = v.slice(0, 8)
        if (v.length > 4) {
            v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`
        } else if (v.length > 2) {
            v = `${v.slice(0, 2)}/${v.slice(2)}`
        }
        input.value = v
        if (onChange) onChange(v)
    }

    return (
        <Input
            defaultValue={value}
            onInput={handleDateInput}
            maxLength={10}
            placeholder='dd/mm/yyyy'
            readOnly={readOnly}
            className={`focus-visible:ring-0! text-gray-700 disabled:opacity-90! border-none shadow-none rounded-none  ${className}`}
            style={
                readOnly
                    ? {
                        border: 'none',
                        boxShadow: 'none',
                        background: 'transparent'
                    }
                    : {}
            }
        />
    )
}

// Component for Inner Table
const TransferDetailRow = memo(
    ({
        detail,
        index,
        isEdit,
        onUpdateField
    }: {
        detail: TransferDetailType
        index: number
        isEdit: boolean
        onUpdateField?: (index: number, field: keyof TransferDetailType, value: any) => void
    }) => {
        const { info } = useAuthStore()
        const { data: departmentOptions } = useQuery({
            queryKey: ['company-departments', info?.companyId],
            queryFn: () => companyDepartmentApi.getAll(Number(info?.companyId)),
            select: (data: any) =>
                data?.map((item: any) => ({
                    value: item.departmentId,
                    label: item?.departmentInfo?.departmentName || '--Chưa xác định--'
                })) || [],
            enabled: !!info?.companyId
        })

        const cellClass = isEdit
            ? 'w-full min-h-[32px] px-2 py-1 text-sm border-none shadow-none focus-visible:ring-1 focus-visible:ring-blue-500 bg-transparent'
            : 'w-full h-full border-none shadow-none rounded-none px-2 py-1.5 text-sm bg-transparent focus-visible:ring-0 text-gray-700'

        const cellStyle = isEdit ? {} : { border: 'none', boxShadow: 'none', background: 'transparent' }

        const handleChange = useCallback(
            (field: keyof TransferDetailType, value: any) => {
                if (onUpdateField) {
                    onUpdateField(index, field, value)
                }
            },
            [index, onUpdateField]
        )

        const handleUpdateDepartment = (idx: number, deptId: number) => {
            if (!detail.sampleReturnDetails) return
            const newDetails = detail.sampleReturnDetails.map((item: any, i: number) => {
                if (i === idx) {
                    const dept = departmentOptions?.find((d: any) => d.value === deptId)
                    return {
                        ...item,
                        departmentId: deptId,
                        departmentName: dept?.label || item.departmentName
                    }
                }
                return item
            })
            handleChange('sampleReturnDetails', newDetails)
        }

        const handleToggleSelected = (idx: number, checked: boolean) => {
            if (!detail.sampleReturnDetails) return
            const newDetails = detail.sampleReturnDetails.map((item: any, i: number) =>
                i === idx ? { ...item, isSelected: checked ? 1 : 0 } : item
            )
            handleChange('sampleReturnDetails', newDetails)
        }

        const handleCellClick = (e: React.MouseEvent<HTMLTableCellElement>) => {
            if (isEdit && e.target === e.currentTarget) {
                const input = e.currentTarget.querySelector('textarea, input') as HTMLElement
                input?.focus()
            }
        }

        return (
            <tr className='bg-white last:border-b-0 group align-top'>
                <td className='px-2 py-1 text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                    {index + 1}
                </td>
                <td
                    className='text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top w-[90px]'
                    onClick={handleCellClick}
                >
                    <DateInput
                        value={detail.receivedDate}
                        readOnly={!isEdit}
                        className={cellClass}
                        onChange={(v) => handleChange('receivedDate', v)}
                    />
                </td>
                <td
                    className='text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top w-[90px]'
                    onClick={handleCellClick}
                >
                    <DateInput
                        value={detail.returnDate}
                        readOnly={!isEdit}
                        className={cellClass}
                        onChange={(v) => handleChange('returnDate', v)}
                    />
                </td>
                <td
                    className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 font-medium text-gray-700 p-0 align-top w-[120px]'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.sampleCode}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('sampleCode', v)}
                    />
                </td>
                <td
                    className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.sampleName}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('sampleName', v)}
                    />
                </td>
                <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 px-2 py-1 align-top'>
                    {detail.sampleReturnDetails && detail.sampleReturnDetails.length > 0 ? (
                        <div className='flex flex-col gap-1'>
                            {detail.sampleReturnDetails.map((item: any, idx: number) => {
                                // isSelected mặc định 1 nếu chưa có
                                const isSelected = item.isSelected === undefined ? 1 : item.isSelected
                                return (
                                <div key={idx} className='text-sm flex items-start gap-1.5 flex-wrap'>
                                    {isEdit ? (
                                        <Checkbox
                                            checked={isSelected === 1}
                                            onCheckedChange={(checked) => handleToggleSelected(idx, !!checked)}
                                            className='mt-0.5 flex-shrink-0'
                                        />
                                    ) : (
                                        <span className={cn('flex-shrink-0 mt-0.5', isSelected === 0 && 'opacity-40')}>•</span>
                                    )}
                                    <span className={cn(isSelected === 0 && 'line-through text-gray-400')}>
                                        {item.serviceName}
                                    </span>
                                    {isEdit ? (
                                        <CustomFilterDropdown
                                            options={departmentOptions || []}
                                            value={item.departmentId}
                                            onChange={(val) => handleUpdateDepartment(idx, Number(val))}
                                            placeholder='Chọn phòng ban'
                                            triggerClassName='h-auto w-auto text-blue-600 border-none shadow-none p-0 text-left bg-transparent focus:ring-0 text-sm font-normal  min-w-[120px]'
                                        />
                                    ) : (
                                        <span className='font-normal'>{item?.departmentName}</span>
                                    )}
                                </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className='text-sm'>{detail.analysisIndicator}</div>
                    )}
                </td>
                <td
                    className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.sampleStatus}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('sampleStatus', v)}
                    />
                </td>
                <td
                    className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.sampleQuantity}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass + (isEdit ? '' : ' text-center')}
                        onChange={(v) => handleChange('sampleQuantity', v)}
                    />
                </td>
                <td
                    className='border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.labFeedback}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('labFeedback', v)}
                    />
                </td>
                <td
                    className='border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700 p-0 align-top'
                    onClick={handleCellClick}
                >
                    <DebouceTextarea
                        defaultValue={detail.storageCondition}
                        readOnly={!isEdit}
                        style={cellStyle}
                        className={cellClass}
                        onChange={(v) => handleChange('storageCondition', v)}
                    />
                </td>
            </tr>
        )
    }
)

// Component for Inner Table
export const TransferDetailsTable = ({
    details,
    isEdit = false,
    onUpdateField
}: {
    details: TransferDetailType[]
    isEdit?: boolean
    onUpdateField?: (index: number, field: keyof TransferDetailType, value: any) => void
}) => {
    // Note: Removed unused companyDepartmentApi query

    const tableRef = useRef<HTMLTableElement>(null)
    const [colWidths, setColWidths] = useState<string[]>([])

    useLayoutEffect(() => {
        if (!tableRef.current) return

        const ths = tableRef.current.querySelectorAll('thead th')
        const widths = Array.from(ths).map((th) => `${th.getBoundingClientRect().width}px`)

        setColWidths(widths)

        // freeze layout
        tableRef.current.classList.add('table-fixed')
    }, [details?.length])

    return (
        <div className='bg-white rounded-none dark:bg-zinc-900 dark:border-zinc-800'>
            <div className='border border-gray-300 rounded max-h-[600px] overflow-auto'>
                <table className='w-full text-sm border-collapse rounded-none min-w-[1200px]' ref={tableRef}>
                    <colgroup>
                        {colWidths.map((w, i) => (
                            <col key={i} style={{ width: w }} />
                        ))}
                    </colgroup>

                    <thead className='bg-blue-50 sticky top-0 z-10'>
                        <tr>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[50px] whitespace-nowrap bg-blue-50'>
                                STT
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[90px] whitespace-nowrap bg-blue-50'>
                                Ngày <br /> nhận mẫu
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[90px] whitespace-nowrap bg-blue-50'>
                                Ngày trả <br /> kết quả
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[120px] whitespace-nowrap bg-blue-50'>
                                Mã số mẫu
                            </th>
                            <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[150px] bg-blue-50'>
                                Tên mẫu
                            </th>
                            <th className='px-1 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 min-w-[300px] bg-blue-50'>
                                Chỉ tiêu phân tích
                            </th>
                            <th className='px-1 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[120px] bg-blue-50'>
                                Tình trạng <br /> mẫu
                            </th>
                            <th className='px-1 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[120px] bg-blue-50'>
                                Lượng <br /> mẫu
                            </th>
                            <th className='px-1 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[150px] bg-blue-50'>
                                Phản hồi <br /> PTN
                            </th>
                            <th className='px-1 py-1 text-center font-semibold text-gray-900 border-b border-gray-300 w-[120px] bg-blue-50'>
                                Điều kiện bảo quản <br /> mẫu tại PTN
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {details.length > 0 ? (
                            details.map((detail, index) => (
                                <TransferDetailRow
                                    key={detail.id || index}
                                    detail={detail}
                                    index={index}
                                    isEdit={isEdit}
                                    onUpdateField={onUpdateField}
                                />
                            ))
                        ) : (
                            <tr>
                                <td colSpan={10} className='text-center py-4 text-gray-500'>
                                    Không có dữ liệu
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

// Component for Code Cell with Expand Button
const CodeCell = ({ row }: { row: any }) => {
    return (
        <div className='flex items-center gap-2'>
            <CustomButton
                mode='soft'
                size='sm'
                color={'success'}
                className='h-6 w-6 p-0 hover:bg-info/10 dark:hover:bg-info/20 rounded-sm transition-colors'
                onClick={() => row.toggleExpanded()}
            >
                {row.getIsExpanded() ? (
                    <ChevronDown className='size-4 text-green-600' />
                ) : (
                    <ChevronRight className='size-4 text-green-600' />
                )}
            </CustomButton>
            <span className='font-medium text-blue-600 cursor-pointer hover:underline' onClick={() => row.toggleExpanded()}>
                {row.original.code}
            </span>
        </div>
    )
}

export const useColumnsTransfer = ({
    onEdit,
    onUpdateStatus,
    handleView,
    handleDelete,
    onDownLoad
}: {
    onEdit: (id: number, isApprove?: boolean) => void
    onUpdateStatus: (data: { id: number; isActived: number }) => void
    handleView: (id: number) => void
    handleDelete: (id: number) => void
    onDownLoad?: (id: number) => void
}) => {
    // const { canEdit, canDelete } = usePermission()
    const { info } = useAuthStore()

    const columns = useMemo(
        (): ColumnDef<TransferType>[] => [
            {
                id: 'stt',
                header: 'STT',
                cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
                size: 50
            },
            {
                accessorKey: 'code',
                header: 'Số/Code',
                cell: ({ row }) => (
                    <div className='font-semibold text-primary'>{row.original?.srCode}</div>
                )
            },
            {
                accessorKey: 'stCreatedAt',
                header: 'Ngày lập',
                cell: ({ row }) => (
                    <div className='font-medium wrap-break-word whitespace-normal '>
                        {row.original.stCreatedAt ? formatDate(row.original.stCreatedAt) : '--'}
                    </div>
                )
            },

            // {
            //     accessorKey: 'stdocumentNo',
            //     header: 'Số tài liệu',
            //     cell: ({ row }) => <div className='text-gray-700'>{row.original.stdocumentNo || '--'}</div>
            // },
            // {
            //     accessorKey: 'stVersion',
            //     header: 'Lần ban hành',
            //     cell: ({ row }) => <div className='text-gray-700 text-center'>{row.original.stVersion || '--'}</div>
            // },
            // {
            //     accessorKey: 'stEffectiveDate',
            //     header: 'Ngày hiệu lực',
            //     cell: ({ row }) => (
            //         <div className='text-gray-700'>
            //             {row.original.stEffectiveDate ? formatDate(row.original.stEffectiveDate) : '--'}
            //         </div>
            //     )
            // },
            {
                accessorKey: 'isActived', // Using the root-level isActived for status
                header: 'Trạng thái',
                cell: ({ row }) => <ActiveStatusTransfer status={row?.original?.isActived} />
            },
            // {
            //     id: 'departments',
            //     header: 'Phòng ban thực hiện',
            //     cell: ({ row }) => {
            //         // Extract unique department names from sampleTransferDetails
            //         const departments = row.original.sampleTransferDetails
            //             ?.map((detail: any) => detail.departmentName)
            //             .filter((name: string, index: number, self: string[]) => name && self.indexOf(name) === index)

            //         return (
            //             <div className='text-gray-700 whitespace-normal'>
            //                 {departments && departments.length > 0 ? departments.join(', ') : '--'}
            //             </div>
            //         )
            //     }
            // },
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
                            <CustomDropdownMenu>
                                <CustomDropdownMenuTrigger asChild>
                                    <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                        <MoreVertical className='size-4' />
                                    </CustomButton>
                                </CustomDropdownMenuTrigger>
                                <CustomDropdownMenuContent align='end' className='rounded border border-blue-400'>
                                    <CustomDropdownMenuItem onClick={() => onEdit(row.original.quotationId)}>
                                        <div className='flex items-center gap-2 cursor-pointer text-teal-600'>
                                            <FileCog className='size-4 text-teal-600' />
                                            <span className='text-teal-600'>Xử lý phiếu chuyển mẫu</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                    <CustomDropdownMenuItem asChild>
                                        <div
                                            className='flex items-center gap-2 cursor-pointer '
                                            onClick={() => onDownLoad?.(row?.original?.quotationId)}
                                        >
                                            <Download className='size-4 text-primary' />
                                            <span className='text-primary'>Tải xuống phiếu chuyển mẫu</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                    {/* <>
                                        {row?.original?.isActived === ACTIVE_STATUS_TRANSFER.PENDING && (
                                            <CustomDropdownMenuItem asChild>
                                                <div
                                                    className='flex items-center gap-2 cursor-pointer '
                                                    onClick={() => onEdit(row.original.id, true)}
                                                >
                                                    <CheckCircle className='size-4 text-green-600' />
                                                    <span className='text-green-600'>Duyệt phiếu chuyển mẫu</span>
                                                </div>
                                            </CustomDropdownMenuItem>
                                        )}
                                    </> */}
                                    <>
                                        {/* <CustomDropdownMenuSeparator />

                                        <CustomDropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleDelete(row?.original?.id)
                                            }}
                                        >
                                            <div className='flex items-center gap-2 text-destructive'>
                                                <Trash2Icon className='size-4 mr-2 text-destructive' />
                                                Xóa
                                            </div>
                                        </CustomDropdownMenuItem> */}
                                    </>
                                </CustomDropdownMenuContent>
                            </CustomDropdownMenu>
                        </div>
                    )
                }
            }
        ],
        []
    )

    return columns
}

export const useColumnsReceiptActived = ({ onCreate }: { onCreate: (id: number) => void }) => {
    const { canAdd } = usePermission()

    const columns = useMemo(
        (): ColumnDef<GetAllQuotationBySampleTransferResType>[] => [
            {
                id: 'stt',
                header: 'STT',
                cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
                size: 50
            },
            {
                accessorKey: 'srCode',
                header: 'Số/Code',
                cell: ({ row }) => (
                    <div className='font-medium text-blue-600'>{row.original.sampleReceipts?.[0]?.srCode ?? '--'}</div>
                )
            },

            {
                accessorKey: 'quotationDate',
                header: 'Ngày nhận',
                cell: ({ row }) => (
                    <div className='text-gray-700'>
                        {row.original.quotationDate ? formatDate(row.original.quotationDate) : '--'}
                    </div>
                )
            },
            {
                accessorKey: 'srApprovedDate',
                header: 'Ngày duyệt',
                cell: ({ row }) => (
                    <div className='text-gray-700'>
                        {row.original.sampleReceipts?.[0]?.srApprovedDate
                            ? formatDate(row.original.sampleReceipts?.[0]?.srApprovedDate)
                            : '--'}
                    </div>
                )
            },
            {
                accessorKey: 'status',
                header: 'Trạng thái',
                cell: () => {
                    return (
                        <div
                            className={cn(
                                'flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium w-fit text-blue-600'
                            )}
                        >
                            <FileText className='w-3.5 h-3.5 text-blue-600' />
                            Chờ tạo phiếu
                        </div>
                    )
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
                        <div className='flex justify-center gap-2'>
                            {canAdd && (
                                <CustomButton
                                    color='primary'
                                    size='sm'
                                    className='bg-blue-50 text-blue-600 gap-1 hover:bg-blue-100 hover:text-blue-700'
                                    onClick={() => onCreate(row.original.sampleReceipts?.[0]?.quotationId)}
                                >
                                    <PlusCircleIcon className='size-4' />
                                    Tạo phiếu chuyển
                                </CustomButton>
                            )}
                        </div>
                    )
                }
            }
        ],
        [canAdd]
    )

    return columns
}
