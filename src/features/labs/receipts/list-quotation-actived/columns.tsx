import type { ColumnDef } from '@tanstack/react-table'
import { FileText, PlusCircleIcon } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import LangText from '~/components/lang-text'
import { usePermission } from '~/hooks/use-permissions'
import { formatDate } from '~/utils/format'
import type { GetAllQuotationDetailByReceiptResType } from '../receipt.type'
import { cn } from '~/utils/cns'

export const useColumnsQuotationActived = ({
    onEdit,
    onDownLoad,
    hideActions
}: {
    onEdit: (id: number, idCus: number) => void
    onDownLoad?: (id: number) => void
    hideActions?: boolean
}) => {
    const { canAdd } = usePermission()

    const columns = useMemo(
        (): ColumnDef<GetAllQuotationDetailByReceiptResType>[] => [
            {
                id: 'stt',
                header: 'STT',
                cell: ({ row }) => <div className='text-gray-400'>{row.index + 1}</div>,
                size: 50
            },
            // {
            //     accessorKey: 'quotationCode',
            //     header: 'Số báo giá',
            //     cell: ({ row }) => <div className='font-semibold text-primary text-left'>{row.original?.quotationCode}</div>
            // },
            {
                accessorKey: 'customerName',
                header: 'Tên khách hàng',
                cell: ({ row }) => (
                    <div className='font-medium text-left'>{`${row.original?.customerCatalog?.firstName} ${row.original?.customerCatalog?.lastName}`}</div>
                )
            },
            {
                accessorKey: 'phoneNumber',
                header: 'Điện thoại liên hệ',
                cell: ({ row }) => (
                    <div className='text-left'>
                        <Link to={`tel:${row.getValue('phoneNumber')}`} className='text-blue-600 hover:underline'>
                            {row.original?.customerCatalog?.telContact ? row.original?.customerCatalog?.telContact : '--'}
                        </Link>
                    </div>
                )
            },

            {
                accessorKey: 'createdAt',
                header: 'Ngày lập',
                cell: ({ row }) => (
                    <div className='text-left '>
                        {row?.original?.quotationDate ? formatDate(row?.original?.quotationDate) : '--'}
                    </div>
                )
            },
            // {
            //     accessorKey: 'price',
            //     header: 'Tổng tiền',
            //     cell: ({ row }) => {
            //         const price = row.original?.quotationTotal
            //         const formatted = new Intl.NumberFormat('vi-VN', {
            //             style: 'currency',
            //             currency: 'VND'
            //         }).format(price)
            //         return <div className='text-left'>{formatted}</div>
            //     }
            // },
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
                            Chờ tạo mẫu
                        </div>
                    )
                }
            },
            {
                id: 'actions',
                header: () => (
                    <div className='text-left'>
                        <LangText langKey='ERP_DIA_ACTION' />
                    </div>
                ),

                cell: ({ row }) => {
                    return (
                        <div className='flex justify-start gap-2'>
                            {/* Chỉ hiển thị nút Tạo phiếu nhận mẫu khi status chưa phải là 3 (Đã xác nhận) hoặc 4 (Đã duyệt) */}
                            {/* {row.original.isActived !== 3 && row.original.isActived !== 4 && ( */}
                            <CustomButton
                                color='primary'
                                size='sm'
                                className='bg-purple-50 text-blue-600 gap-1 hover:bg-blue-200 hover:text-blue-700'
                                onClick={() => onEdit(row?.original?.id, row?.original?.customerId)}
                            >
                                <PlusCircleIcon />
                                Tạo phiếu nhận mẫu
                            </CustomButton>
                            {/* )} */}
                            {/* <CustomButton
                                color='success'
                                size='sm'
                                className='bg-green-50 text-green-600 gap-1 hover:bg-green-200 hover:text-green-700'
                                onClick={() => onDownLoad?.(row.original.id)}
                            >
                                <Download className='size-4' />
                                Tải xuống
                            </CustomButton> */}
                        </div>
                    )
                }
            }
        ],
        [canAdd]
    )

    if (hideActions) {
        return columns.filter((c) => c.id !== 'actions')
    }

    return columns
}
