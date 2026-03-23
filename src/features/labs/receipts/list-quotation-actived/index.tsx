import { useState } from 'react'
import { DataTable } from '~/components/customs/data-table'

import { useQuery } from '@tanstack/react-query'
import ReceiptAddNew from '../receipt-add-new'
import { receiptApi } from '../receipt.api'
import { useColumnsQuotationActived } from './columns'

export default function QuotationListActived({ startDate, endDate }: { startDate?: number; endDate?: number }) {
    const [open, setOpen] = useState(false)
    const [quotationId, setQuotationId] = useState<number>()

    const [customerId, setCustomerId] = useState<number | null>(null)

    const activeTab = 1

    const { data: items } = useQuery({
        queryKey: ['customer-quotation-api-actived', activeTab, startDate, endDate],
        queryFn: () => receiptApi.getAllQuotationByReceipt(activeTab, startDate, endDate)
    })

    console.log('items', items)

    const handleEdit = (id: number, cusId: number) => {
        setQuotationId(id)
        setCustomerId(cusId)
        setOpen(true)
    }

    const downloadDirect = async (id: number) => {
        try {
            const res = await receiptApi.downFile(id)

            if (!(res instanceof Blob)) {
                console.error('Lỗi: Response không phải là Blob', res)
                return
            }

            const blob = res
            const fileName = 'PhieuNhanMau.docx'
            const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

            const finalBlob = blob.type ? blob : new Blob([blob], { type: mimeType })
            const url = URL.createObjectURL(finalBlob)

            const a = document.createElement('a')
            a.href = url
            a.download = fileName
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        } catch (error) {
            console.error('Download error:', error)
        }
    }

    const columns = useColumnsQuotationActived({
        onEdit: handleEdit,
        onDownLoad: downloadDirect,
        hideActions: false
    })

    return (
        <div className=''>
            {open && (
                <ReceiptAddNew
                    open={open}
                    customerId={customerId as number}
                    setOpen={setOpen}
                    quotationId={quotationId as number}
                />
            )}

            {/* <Collapsible open={openDropdown} onOpenChange={setOpenDropdown} className=''> */}
            {/* <div className='flex items-center justify-between mb-2'>
                    <CollapsibleTrigger asChild>
                        <div className='flex items-center gap-3 cursor-pointer'>
                            <p className='font-bold text-gray-700 text-sm uppercase'>Báo giá chờ tạo mẫu</p>
                            {openDropdown ? <ChevronDown size={14} /> : <ChevronRight size={13} />}
                        </div>
                    </CollapsibleTrigger>
                </div> */}
            {/* <CollapsibleContent className='flex flex-col gap-2'> */}
            <DataTable columns={columns} data={items ?? []} />
            {/* </CollapsibleContent> */}
            {/* </Collapsible> */}
        </div>
    )
}
