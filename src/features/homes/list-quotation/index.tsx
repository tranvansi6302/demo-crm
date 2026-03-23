// import { useSearchParams } from 'react-router-dom'
// import { DataTable } from '~/components/customs/data-table'

// import { useQuery } from '@tanstack/react-query'
// import { useColumnsQuotation } from './columns'
// import { quotationApi } from '~/features/labs/quotations/quotation.api'
import DateFilterGroup from '~/features/labs/_componetns/date-filter-group/date-filter-group'
import { QuotationSummaryByNow } from '../summary-quotation'
import { useState } from 'react'
import ReportQuotationStatistics from '../_components/report-quotation-statistics'
import { CustomerPriceQuotationStatistics } from '../_components/customer-price-quotation-statistics/customer-price-quotation-statistics'

export const getVietnameseDateString = (date = new Date()) => {
    return `Ngày ${date.getDate()} tháng ${date.getMonth() + 1} năm ${date.getFullYear()}`
}

export default function QuotationListByDate() {
    // const [searchParams] = useSearchParams()

    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()

    // const activeTab = searchParams.get('IsActived') ? Number(searchParams.get('IsActived')) : undefined
    // const isDescending = searchParams.get('IsDescending') === null ? true : searchParams.get('IsDescending') === 'true'
    // const searchTerm = searchParams.get('TelPhone') || ''

    // const { data: items } = useQuery({
    //     queryKey: ['customer-quotation-api', activeTab, isDescending, searchTerm],
    //     queryFn: () =>
    //         quotationApi.getAll({
    //             IsActived: activeTab,
    //             IsDescending: isDescending,
    //             TelPhone: searchTerm
    //         })
    // })

    // const columns = useColumnsQuotation()

    return (
        <div className='flex flex-col '>
            <DateFilterGroup
                title={`Tổng quan`}
                isHiddenDate={true}
                onChange={(start, end) => {
                    setStartDate(start)
                    setEndDate(end)
                }}
            />
            <div className='flex flex-col gap-3'>
                <QuotationSummaryByNow endDate={endDate} startDate={startDate} />

                <ReportQuotationStatistics end={endDate} start={startDate} />
            </div>
        </div>
    )
}
