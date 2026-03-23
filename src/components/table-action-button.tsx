import { Download, Pencil, Trash2 } from 'lucide-react' // Giả sử dùng lucide-react, thay đổi nếu
import { CustomButton } from './customs/cus-button'
import LangText from './lang-text'
import { useTrans } from '~/hooks/use-trans'
import { usePermission } from '~/hooks/use-permissions'

interface TableActionButtonsProps {
    item: any
    onEdit?: (item: any) => void
    onDelete: (item: any) => void
    isLinkDownload?: string
}

export default function TableActionButtons({ item, onEdit, onDelete, isLinkDownload = '' }: TableActionButtonsProps) {
    const { canEdit, canDelete } = usePermission()

    const t = useTrans()

    const showDelete = !('isActived' in item) || item.isActived === true
    return (
        <div className='flex gap-2 items-center'>
            {canEdit ? (
                <CustomButton
                    mode='text'
                    size='sm'
                    onClick={(e) => {
                        e.stopPropagation()
                        onEdit(item)
                    }}
                    color={'warning'}
                    title={t('ERP_COMMON_MODIFY')}
                >
                    <Pencil className='size-3.5' />
                    <LangText langKey='ERP_COMMON_EDIT' />
                </CustomButton>
            ) : (
                <div className='h-8'></div>
            )}
            {canDelete && canEdit && <div className='w-px h-4 bg-gray-300'></div>}
            {canDelete ? (
                <>
                    <CustomButton
                        mode='text'
                        size='sm'
                        color={'error'}
                        onClick={(e) => {
                            e.stopPropagation()
                            onDelete(item)
                        }}
                        title={t('ERP_COMMON_DELETE')}
                    >
                        <Trash2 className='size-3.5' />
                        <LangText langKey='ERP_COMMON_DELETE' />
                    </CustomButton>
                </>
            ) : (
                <div className='h-8'></div>
            )}
            {isLinkDownload ? (
                <>
                    <div className='w-px h-4 bg-gray-300'></div>
                    <a
                        href={isLinkDownload}
                        target='_blank'
                        className='text-blue-500 h-8 flex items-center gap-2 justify-center px-3 rounded hover:bg-blue-50 whitespace-nowrap text-sm font-medium transition-all'
                    >
                        <Download className='size-3.5' />
                        <LangText langKey='Tải về' />
                    </a>
                </>
            ) : (
                <div className='h-8'></div>
            )}
        </div>
    )
}
