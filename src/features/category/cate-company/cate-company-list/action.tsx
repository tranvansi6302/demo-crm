import { Link } from 'react-router-dom'
import { CustomButton } from '~/components/customs/cus-button'

import { Pencil } from 'lucide-react'
import type { CompanyResType } from '../company.type'
import LangText from '~/components/lang-text'
import { useAuthStore } from '~/stores/auth.store'

export default function CompanyActionEdit({ item }: { item: CompanyResType }) {
    const { info } = useAuthStore()
    return (
        <>
            {info?.empCode == 'erp.nimda' ||
                (info?.empCode == 'erp.admin' && (
                    <>
                        <Link to={`/defines/company-edit/${item.id}`}>
                            <CustomButton mode='text' size='sm' color={'warning'} title='Chỉnh sửa'>
                                <Pencil className='size-3.5' />
                                <LangText langKey='ERP_COMMON_EDIT' />
                            </CustomButton>
                        </Link>
                        <div className='w-px h-4 bg-gray-300'></div>
                    </>
                ))}
        </>
    )
}
