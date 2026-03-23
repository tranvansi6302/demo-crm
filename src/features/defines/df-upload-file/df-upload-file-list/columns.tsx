import type { ColumnDef } from '@tanstack/react-table'
import TableActionButtons from '~/components/table-action-button'
import TableStatus from '~/components/table-status'
import LangText from '~/components/lang-text'
import type { DefineUploadFileResType } from '../df-upload-file.type'

export const createColumns = (
    onEdit: (bank: DefineUploadFileResType) => void,
    onDelete: (bank: DefineUploadFileResType) => void
): ColumnDef<DefineUploadFileResType>[] => [
    {
        id: 'stt',
        header: 'STT',
        cell: ({ row }) => <div className='text-left text-gray-400'>{row.index + 1}</div>
    },
    {
        accessorKey: 'fileName',
        header: () => <LangText langKey='Tên tài liệu' />,
        cell: ({ row }) => (
            <div className='text-left truncate'>
                <a
                    href={row?.original?.filePath}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-primary hover:underline'
                >
                    {row?.original?.fileName}
                </a>
            </div>
        )
    },
    {
        accessorKey: 'fileCategoryId',
        header: () => <LangText langKey='Danh mục tài liệu' />,
        cell: ({ row }) => <div className='text-left'>{row?.original?.fileCategory?.name}</div>
    },
    {
        accessorKey: 'fileDescription',
        header: () => <LangText langKey='Mô tả' />,
        cell: ({ row }) => (
            <div className='text-left max-w-[300px] truncate text-muted-foreground'>
                {row?.original?.fileDescription ? row?.original?.fileDescription : '--'}
            </div>
        )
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
            return <TableActionButtons isLinkDownload={item.filePath} item={item} onDelete={onDelete} onEdit={onEdit} />
        }
    }
]
