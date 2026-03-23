import type { ColumnDef } from '@tanstack/react-table'
import { CheckCircle, Clock, Download, FileCog, MoreVertical, Trash2Icon, X } from 'lucide-react'
import { useLayoutEffect, useMemo, useRef, type JSX } from 'react'
import { Link } from 'react-router-dom'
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
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'
import { formatDate } from '~/utils/format'
import { ActiveStatusQuotation, QUOTATION_STATUS } from '../../_componetns/status-actived/status-receipt'
import DebouncedInput from '../_components/input-debouce'
import type { SampleReceiveResType, SampleReciveDetailsResType } from '../receipt.type'

// Type cho mẫu chi tiết
export type SampleDetailType = {
    id: number
    srdCode: string
    srdName: string
    srdParams: string
    srdState: string
    srdAmount: number
}

// Component hiển thị bảng chi tiết mẫu
export const SampleDetailsTable = ({
    samples,
    onClose,
    onSave,
    isEdit = false,
    hideActions = false,
    onUpdateField,
    isView = false,
    form,
    hideProductionPlace = false,
    hideRegulationCompare = false
}: {
    samples: SampleReciveDetailsResType[]
    onClose?: () => void
    onSave?: () => void
    isEdit?: boolean
    hideActions?: boolean
    onUpdateField?: (id: number, field: keyof SampleReciveDetailsResType, value: any) => void
    isView?: boolean
    form?: JSX.Element
    hideProductionPlace?: boolean
    hideRegulationCompare?: boolean
}) => {
    const tableRef = useRef<HTMLTableElement>(null)

    useLayoutEffect(() => {
        if (!tableRef.current) return
        tableRef.current.classList.add('table-fixed')
    }, [])

    return (
        <div
            className={cn(
                ' bg-white border border-blue-200 rounded dark:bg-zinc-900 dark:border-zinc-800',
                isEdit && ' p-0 border-none '
            )}
        >
            {form}

            <div className=''>
                <div className='overflow-x-auto border border-gray-300'>
                    <table className='w-full text-sm border-collapse' ref={tableRef}>
                        <colgroup>
                            <col style={{ width: '40px' }} />
                            <col style={{ width: '90px' }} />
                            <col style={{ width: '160px' }} />
                            <col style={{ width: '220px' }} />
                            {!hideProductionPlace && <col style={{ width: '160px' }} />}
                            {!hideRegulationCompare && <col style={{ width: '160px' }} />}
                            <col style={{ width: '140px' }} />
                            <col style={{ width: '100px' }} />
                        </colgroup>
                        <thead className='bg-blue-50 py-1'>
                            <tr>
                                <th className=' text-center font-semibold text-gray-900 border-r border-b border-gray-300 w-[50px]'>
                                    <span>STT</span>
                                </th>
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                    <span>Mã số mẫu</span>
                                </th>
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                    <span>Tên mẫu</span>
                                </th>
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                    <span>Chỉ tiêu phân tích</span>
                                </th>
                                {!hideProductionPlace && (
                                    <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                        <span>Địa chỉ sản xuất</span>
                                    </th>
                                )}
                                {!hideRegulationCompare && (
                                    <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                        <span>So với QCVN/TCVN/QĐ</span>
                                    </th>
                                )}
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-r border-b border-gray-300'>
                                    <span>Tình trạng mẫu</span>
                                </th>
                                <th className='px-2 py-1 text-center font-semibold text-gray-900 border-b border-gray-300'>
                                    <span>Lượng mẫu</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {samples.length > 0 ? (
                                samples.map((sample, index) => (
                                    <tr key={index} className='bg-white last:border-b-0 group'>
                                        <td className=' text-center border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                                            {index + 1}
                                        </td>
                                        <td className=' border-r border-b border-dashed border-gray-300 group-last:border-b-0 font-medium text-gray-700'>
                                            <DebouncedInput
                                                disabled={isView}
                                                value={sample.srdCode || ''}
                                                onChange={(val) => onUpdateField?.(sample.id, 'srdCode', val)}
                                                placeholder='Nhập mã số mẫu'
                                                className='py-2'
                                            />
                                        </td>
                                        <td className=' border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                                            <DebouncedInput
                                                disabled={isView}
                                                value={sample.srdName || ''}
                                                onChange={(val) => onUpdateField?.(sample.id, 'srdName', val)}
                                                placeholder='Nhập tên mẫu'
                                                className={cn('py-2', !isView ? 'border-b border-dashed border-gray-400' : '')}
                                            />
                                        </td>
                                        <td className=' border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                                            <DebouncedInput
                                                disabled={isView}
                                                value={sample.srdParams || ''}
                                                onChange={(val) => onUpdateField?.(sample.id, 'srdParams', val)}
                                                placeholder='..........Nhập chỉ tiêu phân tích......................'
                                                className={cn('py-2', !isView ? 'border-b border-dashed border-gray-400' : '')}
                                            />
                                        </td>
                                        {!hideProductionPlace && (
                                            <td className=' border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                                                <DebouncedInput
                                                    disabled={isView}
                                                    value={sample.srdProductionPlace || ''}
                                                    onChange={(val) => onUpdateField?.(sample.id, 'srdProductionPlace', val)}
                                                    placeholder='Nhập địa chỉ sản xuất'
                                                    className={cn(
                                                        'py-2',
                                                        !isView ? 'border-b border-dashed border-gray-400' : ''
                                                    )}
                                                />
                                            </td>
                                        )}
                                        {!hideRegulationCompare && (
                                            <td className=' border-r border-b border-dashed border-gray-300 group-last:border-b-0 text-gray-700'>
                                                <DebouncedInput
                                                    disabled={isView}
                                                    value={sample.srdRegulationCompare || ''}
                                                    onChange={(val) => onUpdateField?.(sample.id, 'srdRegulationCompare', val)}
                                                    placeholder='Nhập QCVN/TCVN/QĐ'
                                                    className={cn(
                                                        'py-2',
                                                        !isView ? 'border-b border-dashed border-gray-400' : ''
                                                    )}
                                                />
                                            </td>
                                        )}
                                        <td className='border-r border-b border-dashed border-gray-300 group-last:border-b-0  p-0'>
                                            <DebouncedInput
                                                disabled={isView}
                                                value={sample.srdState || ''}
                                                onChange={(val) => onUpdateField?.(sample.id, 'srdState', val)}
                                                placeholder='Nhập tình trạng mẫu..........'
                                                className={cn('py-2', !isView ? 'border-b border-dashed border-gray-400' : '')}
                                            />
                                        </td>

                                        <td className='border-b border-dashed border-gray-300 group-last:border-b-0  p-0'>
                                            <DebouncedInput
                                                disabled={isView}
                                                value={sample.srdAmount || ''}
                                                placeholder='Nhập lượng mẫu......'
                                                onChange={(val) => onUpdateField?.(sample.id, 'srdAmount', val)}
                                                className={cn('py-2', !isView ? 'border-b border-dashed border-gray-400' : '')}
                                            />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <>
                                    <tr>
                                        <td
                                            colSpan={8 - (hideProductionPlace ? 1 : 0) - (hideRegulationCompare ? 1 : 0)}
                                            className='text-center py-4 text-gray-500'
                                        >
                                            Không có dữ liệu
                                        </td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {!hideActions && (
                <div className='mt-2 flex justify-end gap-2 px-4 pb-4'>
                    <CustomButton size='sm' mode='soft' color={'error'} className='h-8 px-4 gap-2' onClick={onClose}>
                        <X className='size-4' />
                        Hủy
                    </CustomButton>
                    <CustomButton size='sm' mode='solid' className='h-8 px-4 gap-2' onClick={onSave}>
                        Lưu lại mẫu
                    </CustomButton>
                </div>
            )}
        </div>
    )
}

// Component cho cột Code với dropdown
const CodeCell = ({ row }: { row: any }) => {
    return (
        <div className='flex items-center gap-2'>
            <span className='font-medium text-blue-600 cursor-pointer hover:underline' onClick={() => row.toggleExpanded()}>
                {row.original.srCode || 'Chưa cập nhật'}
            </span>
        </div>
    )
}

export const useColumnsReceipt = ({
    onEdit,
    onView,
    onUpdateStatus,
    onApprove,
    onDownLoad
}: {
    onEdit: (id: number, idCus: number) => void
    onUpdateStatus: (data: { id: number; isActived: number }) => void
    onView: (id: number, idCus: number) => void
    onApprove?: (id: number, idCus: number) => void
    onDownLoad?: (id: number, uploadFileId: number) => void
}) => {
    const { canEdit, canDelete } = usePermission()
    const { info } = useAuthStore()

    const columns = useMemo(
        (): ColumnDef<SampleReceiveResType>[] => [
            {
                id: 'stt',
                header: 'STT',
                cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>,
                size: 50
            },
            {
                accessorKey: 'quotationCode',
                header: 'Số báo giá',
                cell: ({ row }) => <p className='text-primary font-semibold'>{row.original.serviceQuotation?.quotationCode}</p>
            },
            {
                accessorKey: 'srCreatedAt',
                header: 'Ngày tạo mẫu',
                cell: ({ row }) => (
                    <div className='wrap-break-word whitespace-normal '>
                        {row.getValue('srCreatedAt') ? formatDate(row.getValue('srCreatedAt')) : 'Chưa cập nhật'}
                    </div>
                )
            },
            {
                accessorKey: 'srReceivedDate',
                header: 'Ngày nhận mẫu',
                cell: ({ row }) => (
                    <div className='wrap-break-word whitespace-normal '>
                        {row.getValue('srReceivedDate') ? formatDate(row.getValue('srReceivedDate')) : 'Chưa cập nhật'}
                    </div>
                )
            },
            {
                accessorKey: 'srIssueDate',
                header: 'Ngày trả kết quả',
                cell: ({ row }) => (
                    <div className='wrap-break-word whitespace-normal '>
                        {row.getValue('srIssueDate') ? formatDate(row.getValue('srIssueDate')) : 'Chưa cập nhật'}
                    </div>
                )
            },
            {
                accessorKey: 'customerName',
                header: 'Tên khách hàng',
                cell: ({ row }) => (
                    <div className='font-medium wrap-break-word whitespace-normal min-w-[150px]'>
                        {row?.original?.customerCatalog?.companyName ||
                            [row?.original?.customerCatalog?.firstName, row?.original?.customerCatalog?.lastName]
                                .filter(Boolean)
                                .join(' ') ||
                            'Chưa cập nhật'}
                    </div>
                )
            },
            {
                accessorKey: 'phoneNumber',
                header: 'Điện thoại liên hệ',
                cell: ({ row }) => {
                    return (
                        <Link to={`tel:${row?.original?.customerCatalog?.telContact}`} className='text-blue-600 hover:underline'>
                            {row?.original?.customerCatalog?.telContact || 'Chưa cập nhật'}
                        </Link>
                    )
                }
            },
            {
                accessorKey: 'quotationStatus',
                header: 'Trạng thái',
                cell: ({ row }) => {
                    const quotationStatus = row?.original?.isActived
                    return quotationStatus !== null && quotationStatus !== undefined ? (
                        <ActiveStatusQuotation status={quotationStatus} />
                    ) : (
                        <span className='text-gray-400 text-xs italic'>Chưa có báo giá</span>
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
                    const { info } = useAuthStore()
                    return (
                        <div className='flex justify-center'>
                            <CustomDropdownMenu>
                                <CustomDropdownMenuTrigger asChild>
                                    <CustomButton color={'error'} mode='text' size='sm' className='h-8 w-8 p-0'>
                                        <MoreVertical className='size-4' />
                                    </CustomButton>
                                </CustomDropdownMenuTrigger>
                                <CustomDropdownMenuContent className='rounded border border-blue-400' align='end'>
                                    <CustomDropdownMenuItem
                                        onClick={() => onEdit(row.original.id, row?.original?.customerCatalog?.id)}
                                    >
                                        <div className='flex items-center gap-2 cursor-pointer text-teal-600'>
                                            <FileCog className='size-4 text-teal-600' />
                                            <span className='text-teal-600'>Xử lý phiếu nhận</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                    {row?.original?.isActived == QUOTATION_STATUS.SAMPLE_CONFIRMED && (
                                        <CustomDropdownMenuItem
                                            onClick={() => onApprove?.(row?.original?.id, row?.original?.customerCatalog?.id)}
                                            className='cursor-pointer'
                                        >
                                            <CheckCircle className='size-4 text-green-600' />
                                            <span className='text-green-600'>Duyệt phiếu nhận mẫu</span>
                                        </CustomDropdownMenuItem>
                                    )}
                                    <CustomDropdownMenuItem asChild>
                                        <div
                                            className='flex items-center gap-2 cursor-pointer'
                                            onClick={() =>
                                                onDownLoad?.(
                                                    row?.original?.quotationId,
                                                    Number(
                                                        row?.original?.receiptFileId ||
                                                            (row?.original?.serviceQuotation as any)?.receiptFileId
                                                    )
                                                )
                                            }
                                        >
                                            <Download className='size-4 text-primary' />
                                            <span className='text-primary'>Tải xuống phiếu nhận</span>
                                        </div>
                                    </CustomDropdownMenuItem>
                                    {row.original.isActived === 2 && info?.empCode === 'erp.nimda' && (
                                        <CustomDropdownMenuItem
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                onUpdateStatus({
                                                    id: row.original.id,
                                                    isActived: 0
                                                })
                                            }}
                                        >
                                            <div className='flex items-center gap-2 text-orange-600'>
                                                <Clock className='size-4 text-orange-600' />
                                                Chuyển về chờ duyệt
                                            </div>
                                        </CustomDropdownMenuItem>
                                    )}

                                    {row.original.isActived !== 2 && (
                                        <>
                                            <CustomDropdownMenuSeparator />
                                            <CustomDropdownMenuItem
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    onUpdateStatus({
                                                        id: row.original.id,
                                                        isActived: 2
                                                    })
                                                }}
                                            >
                                                <div className='flex items-center gap-2 text-destructive'>
                                                    <Trash2Icon className='size-4 mr-2 text-destructive' />
                                                    Hủy phiếu nhận
                                                </div>
                                            </CustomDropdownMenuItem>
                                        </>
                                    )}
                                </CustomDropdownMenuContent>
                            </CustomDropdownMenu>
                        </div>
                    )
                }
            }
        ],
        [onEdit, onUpdateStatus, info]
    )

    return columns
}
