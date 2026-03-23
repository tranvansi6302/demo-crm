import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefineMailResType } from '../df-mail.type'

export const createColumns = (
    onEdit: (mail: DefineMailResType) => void,
    onDelete: (mail: DefineMailResType) => void
): ColumnDef<DefineMailResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'displayName',
        header: () => <LangText langKey='Tên hiển thị' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('displayName')}</div>
    },
    {
        accessorKey: 'host',
        header: () => <LangText langKey='Máy chủ' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('host')}</div>
    },
    {
        accessorKey: 'port',
        header: () => <LangText langKey='Cổng' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('port')}</div>
    },
    {
        accessorKey: 'userName',
        header: () => <LangText langKey='Tên người dùng' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('userName')}</div>
    },
    {
        accessorKey: 'fromAddress',
        header: () => <LangText langKey='Địa chỉ gửi' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('fromAddress') || '-'}</div>
    },
    {
        accessorKey: 'totalSendToDay',
        header: () => <LangText langKey='Đã gửi hôm nay' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('totalSendToDay')}</div>
    },
    {
        accessorKey: 'maxEmailsPerDay',
        header: () => <LangText langKey='Giới hạn/ngày' />,
        cell: ({ row }) => <div className='text-left'>{row.getValue('maxEmailsPerDay')}</div>
    },
    {
        accessorKey: 'isActived',
        header: () => <LangText langKey='ERP_COMMON_STATUS' />,
        cell: ({ row }) => <TableStatus isActive={row?.getValue('isActived')} />
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const item = row.original
            return <TableActionButtons item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
