import { Main } from '~/layouts/main'
import ContractorStatistics from './contractor-statistics'
import { CustomerPriceQuotationStatistics } from './customer-price-quotation-statistics/customer-price-quotation-statistics'
import ReportQuotationStatistics from './report-quotation-statistics'
import { QuotationDetailStatistics } from './quotation-detail-statistics/quotation-detail-statistics'
import { useState } from 'react'
import DateFilterGroup from '~/features/labs/_componetns/date-filter-group/date-filter-group'
import SrMinistryMameStatistics from './sr-ministry-mame-statistics'

function StatisticsDemo() {
    const [startDate, setStartDate] = useState<number>()
    const [endDate, setEndDate] = useState<number>()
    return (
        <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1e1e1e] flex flex-col gap-5'>
            <DateFilterGroup
                title={`Tổng quan`}
                onChange={(start, end) => {
                    setStartDate(start)
                    setEndDate(end)
                }}
            />

            <SrMinistryMameStatistics />

            {/* 4 card doanh thu */}
            <ReportQuotationStatistics end={endDate} start={startDate} />

            {/* thống kê nhà thầu */}
            <ContractorStatistics end={endDate as number} start={startDate as number} />

            {/* thống kê số tiền khách hàng theo báo giá */}
            <CustomerPriceQuotationStatistics end={endDate as number} start={startDate as number} />

            {/* Danh sách báo giá khách hàng */}
            <QuotationDetailStatistics end={endDate as number} start={startDate as number} />
        </Main>
    )
}

export default StatisticsDemo
