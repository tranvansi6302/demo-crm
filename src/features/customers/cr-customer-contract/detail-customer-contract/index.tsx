import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { useTrans } from '~/hooks/use-trans'
import LangText from '~/components/lang-text'
import { customerContractApi } from '../cr-customer-contract.api'
import { cn } from '~/utils/cns'
import { formatDate, formatCurrency } from '~/utils/format'
import { CustomButton } from '~/components/customs/cus-button'
import { ChevronLeft, Download } from 'lucide-react'

export default function CustomerContractDetail() {
    const t = useTrans()
    const { id } = useParams()
    const navigate = useNavigate()

    const { data: contract, isLoading } = useQuery({
        queryKey: ['customer-contract-detail', id],
        queryFn: () => customerContractApi.getById(Number(id)),
        enabled: !!id
    })

    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">Đang tải...</div>
    }

    if (!contract) {
        return <div className="p-8 text-center text-red-500">Không tìm thấy thông tin hợp đồng!</div>
    }

    return (
        <div className='flex flex-col h-screen overflow-hidden'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('Chi tiết hợp đồng')]} />
                        <CustomButton mode='outline' onClick={() => navigate('/crm/contract')}>
                            <ChevronLeft className='size-4 mr-2' />
                            <LangText langKey='Quay lại hợp đồng' />
                        </CustomButton>
                    </div>
                </div>
            </div>
            <Main className='flex-1 overflow-y-auto bg-[#f9f9f9] dark:bg-[#111] p-4 lg:p-6'>
                <div className='max-w-7xl mx-auto'>
                    <div className='bg-white dark:bg-zinc-900 rounded shadow-sm border border-gray-100 dark:border-zinc-800 p-8 min-h-full'>
                        <h2 className='text-lg font-bold text-gray-800 dark:text-zinc-100 mb-6 flex items-center gap-2'>
                            <LangText langKey='Thông tin hợp đồng' />
                        </h2>

                        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8'>
                            <DetailItem label='Tên hợp đồng' value={contract.title} colSpan={2} />
                            <DetailItem label='Số hợp đồng' value={contract.contractNumber} />
                            <DetailItem label='Ngày bắt đầu' value={formatDate(contract.startDate)} />
                            <DetailItem label='Ngày kết thúc' value={formatDate(contract.endDate)} />
                            <DetailItem label='Nhà cung cấp' value={contract.supplierCatalog?.name} />
                            <DetailItem label='Ghi chú' value={contract.notes} colSpan={4} />
                        </div>

                        <div className='mt-10 pt-8 border-t border-dashed border-gray-200 dark:border-zinc-800'>
                            <h2 className='text-lg font-bold text-gray-800 dark:text-zinc-100 mb-6 flex items-center gap-2'>
                                <LangText langKey='Thông tin thanh toán & Hóa đơn' />
                            </h2>

                            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8'>
                                <DetailItem label='Hình thức thanh toán' value={contract.payMedId === 1 ? 'Tiền mặt' : contract.payMedId === 2 ? 'Chuyển khoản' : '--'} />
                                <DetailItem label='Thanh toán đợt' value={contract.ctPaymentPhase ? `Đợt ${contract.ctPaymentPhase}` : '--'} />
                                <DetailItem label='Số tiền thanh toán' value={contract.ctPaymentAmount ? formatCurrency(contract.ctPaymentAmount) : '--'} className='text-blue-600 font-bold' />
                                <DetailItem label='Ngày thanh toán TT' value={formatDate(contract.ctActualPaymentDate)} />
                                <DetailItem label='Số hóa đơn' value={contract.ctInvoiceNumber} />
                                <DetailItem label='Ngày hóa đơn' value={formatDate(contract.ctInvoiceDate)} />
                            </div>
                        </div>

                        <div className='mt-10 pt-8 border-t border-dashed border-gray-200 dark:border-zinc-800'>
                            <h2 className='text-lg font-bold text-gray-800 dark:text-zinc-100 mb-6 flex items-center gap-2'>
                                <LangText langKey='Tài liệu đính kèm' />
                            </h2>
                            {contract.attachmentUrl ? (
                                <a
                                    href={`https://external.365sharing.org/api-erp-tkm-test/${contract.attachmentUrl}`}
                                    target='_blank'
                                    rel="noreferrer"
                                    className='text-blue-600 hover:underline flex items-center gap-2 font-medium text-[15px]'
                                >
                                    <LangText langKey='Xem / Tải xuống tài liệu đính kèm' /> <Download size={16} />
                                </a>
                            ) : (
                                <span className='text-gray-400 italic text-sm'>-- Không có tài liệu --</span>
                            )}
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}

function DetailItem({ label, value, colSpan = 1, className = '' }: { label: string, value?: string | number | null, colSpan?: number, className?: string }) {
    return (
        <div className={cn(
            'flex flex-col gap-1',
            colSpan === 2 ? 'md:col-span-2' : colSpan === 4 ? 'md:col-span-2 lg:col-span-4' : 'col-span-1'
        )}>
            <span className='text-[13px] text-gray-400 dark:text-zinc-500 font-medium tracking-tight'><LangText langKey={label} /></span>
            <span className={cn('text-[15px] text-gray-800 dark:text-zinc-200 font-medium whitespace-pre-wrap', className)}>
                {value ?? '--'}
            </span>
        </div>
    )
}
