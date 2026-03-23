import type { ColumnDef } from '@tanstack/react-table'
import { Eye, PlusCircleIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'
import LangText from '~/components/lang-text'
import { formatDate } from '~/utils/format'
import type { GetAllQuotationDetailByReturnResType } from '../return.type'
import { ActiveStatusReturn } from '../../_componetns/status-actived/status-return'

export const columns = (onCreate?: (id: number) => void): ColumnDef<GetAllQuotationDetailByReturnResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-gray-400'>{row.index + 1}</div>,
        size: 50
    },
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
        accessorKey: 'address',
        header: 'Địa chỉ',
        cell: ({ row }) => (
            <div className='text-left'>
                {row.original?.customerCatalog?.address ? row.original?.customerCatalog?.address : '--'}
            </div>
        )
    },
    {
        accessorKey: 'createdAt',
        header: 'Ngày tạo',
        cell: ({ row }) => (
            <div className='text-left'>{row?.original?.quotationDate ? formatDate(row?.original?.quotationDate) : '--'}</div>
        )
    },
    {
        accessorKey: 'price',
        header: 'Tổng tiền',
        cell: ({ row }) => {
            const price = row.original?.quotationTotal
            const formatted = new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
            }).format(price)
            return <div className='text-left'>{formatted}</div>
        }
    },
    {
        accessorKey: 'status',
        header: 'Trạng thái',
        cell: ({ row }) => {
            return <ActiveStatusReturn status={row.original?.isActived} />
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
                    <CustomButton mode={'soft'} size={'sm'} className='bg-blue-50 text-blue-600'>
                        <Eye className='w-4 h-4 mr-1' />
                        Xem báo giá
                    </CustomButton>
                    {onCreate && row.original?.isActived === 9 && (
                        <CustomButton
                            mode={'soft'}
                            size={'sm'}
                            className='bg-green-50 text-green-600 hover:bg-green-100'
                            onClick={() => onCreate(row.original.sampleTransferId)}
                        >
                            <PlusCircleIcon className='w-4 h-4 mr-1' />
                            Tạo phiếu chuyển kết quả
                        </CustomButton>
                    )}
                </div>
            )
        }
    }
]
