import { useQuery } from '@tanstack/react-query'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { FileDown } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { CustomCard } from '~/components/customs/cus-card'
import { CHART_COLORS } from '~/components/customs/cus-chart'
import { Button } from '~/shadcn/button'

import { QuotationSummaryByNow } from '../../summary-quotation' // relative from features/homes/_components/quotation-detail-statistics
import { processStatisticApi } from '../../../process-statistic/process-statistic.api' // relative from features/homes/_components/quotation-detail-statistics
import ContractorStatistics from '../contractor-statistics' // relative from features/homes/_components/quotation-detail-statistics
import ReportQuotationStatistics from '../report-quotation-statistics' // relative from features/homes/_components/quotation-detail-statistics
import SrMinistryMameStatistics from '../sr-ministry-mame-statistics' // relative from features/homes/_components/quotation-detail-statistics

export function OverviewTab({ start, end, titleDate }: { start: number; end: number; titleDate?: string }) {
    const year = start ? new Date(start * 1000).getFullYear() : undefined

    const { data: quotationsByMonth } = useQuery({
        queryKey: ['getReport-quotation-monthly-summary', year],
        queryFn: () =>
            processStatisticApi.GetReportQuotationMonthlySummary({
                year: year as number
            }),
        enabled: !!year
    })

    const { data: allTopEmployeeQuotation } = useQuery({
        queryKey: ['all-top-employee-quotation', start, end],
        queryFn: () =>
            processStatisticApi.getReportTopEmployeeQuotation({
                top: 5,
                from: start as number,
                to: end as number
            }),
        enabled: !!start && !!end
    })

    const { data: allTopCustomerQuotation } = useQuery({
        queryKey: ['all-top-customer-quotation', start, end],
        queryFn: () =>
            processStatisticApi.getReportTopCustomerQuotation({
                top: 5,
                from: start as number,
                to: end as number
            }),
        enabled: !!start && !!end
    })

    const chartData = quotationsByMonth?.map((item) => {
        return {
            name: `T${item.month}`,
            value: item.totalQuotations,
            amount: item.totalCompleted
        }
    })

    const handleExportExcel = async () => {
        if (!quotationsByMonth || quotationsByMonth.length === 0) return

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet(`Thống kê năm ${year}`)

        // Header
        const header = ['Tháng', 'Tổng báo giá', 'Tổng đơn hoàn thành']
        const headerRow = worksheet.addRow(header)
        headerRow.font = { bold: true }
        headerRow.eachCell((cell) => {
            cell.alignment = { horizontal: 'center', vertical: 'middle' }
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF4B5563' }
            }
            cell.font = { color: { argb: 'FFFFFFFF' }, bold: true }
        })

        // Data
        quotationsByMonth.forEach((item) => {
            const row = worksheet.addRow([`Tháng ${item.month}`, item.totalQuotations || 0, item.totalCompleted || 0])
            row.eachCell((cell, colNum) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                if (colNum > 1) {
                    cell.alignment = { horizontal: 'right' }
                } else {
                    cell.alignment = { horizontal: 'center' }
                }
            })
        })

        worksheet.getColumn(1).width = 15
        worksheet.getColumn(2).width = 20
        worksheet.getColumn(3).width = 25

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        saveAs(blob, `thong_ke_bao_gia_nam_${year}.xlsx`)
    }

    return (
        <div className='flex flex-col gap-3'>
            <QuotationSummaryByNow endDate={end} startDate={start} />

            <ReportQuotationStatistics end={end} start={start} />

            <div className='grid grid-cols-2 gap-3'>
                {/* Biểu đồ thống kê theo tháng */}
                <CustomCard className='p-2'>
                    <div className='flex items-center justify-between w-full mb-2'>
                        <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                            Thống kê báo giá theo năm
                            <span className='mx-2 text-2xl text-green-600 animate-pulse'>•</span>
                            <span className='text-green-600'>{year}</span>
                        </h3>
                        <Button
                            variant='outline'
                            size='sm'
                            className='h-8 rounded! text-green-600 border-green-600 hover:bg-green-50 gap-2'
                            onClick={handleExportExcel}
                            disabled={!quotationsByMonth || quotationsByMonth.length === 0}
                        >
                            <FileDown size={16} />
                            Xuất Excel
                        </Button>
                    </div>

                    <div className='w-full h-[280px]'>
                        <ResponsiveContainer width='100%' height='100%'>
                            <BarChart data={chartData} margin={{ top: 20, right: 20, left: 30, bottom: 20 }}>
                                <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#f1f5f9' />

                                <XAxis
                                    dataKey='name'
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    interval={0}
                                    label={{
                                        value: 'Tháng',
                                        position: 'insideBottom',
                                        offset: -12,
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                />

                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    domain={[0, 'dataMax + 2']}
                                    label={{
                                        value: 'Tổng đơn hoàn thành',
                                        angle: -90,
                                        dy: 20,
                                        position: 'insideLeft',
                                        offset: -13,
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                />

                                <Tooltip
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const data = payload[0].payload
                                            return (
                                                <div className='bg-white border border-gray-200 rounded-lg p-2 shadow-lg'>
                                                    <p className='text-xs font-semibold text-gray-700 mb-1'>{data.name}</p>
                                                    <p className='text-sm font-bold text-blue-600 mb-1'>
                                                        {payload[0].value} báo giá
                                                    </p>
                                                    <p className='text-xs text-gray-600'>Tổng đơn hoàn thành: {data.amount}</p>
                                                </div>
                                            )
                                        }
                                        return null
                                    }}
                                />

                                <Bar dataKey='value' fill={CHART_COLORS.blue[0]} radius={[4, 4, 0, 0]}>
                                    <LabelList
                                        dataKey='value'
                                        position='top'
                                        style={{
                                            fill: '#3b82f6',
                                            fontSize: '11px',
                                            fontWeight: 600
                                        }}
                                        formatter={(value: number) => (value > 0 ? value : '')}
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CustomCard>

                {/* thống kê nhà thầu */}
                <ContractorStatistics titleDate={titleDate} end={end} start={start} />
            </div>

            <SrMinistryMameStatistics />

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3 pb-3'>
                {/* Card Thống kê khách hàng */}
                <CustomCard className='p-2'>
                    <div className='flex items-center justify-between uppercase text-[15px] font-bold text-gray-600 pt-1 '></div>
                    <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                        Top khách hàng theo báo giá
                        {titleDate && (
                            <>
                                <span className='mx-2 text-2xl text-green-600 animate-pulse'>•</span>
                                <span className='text-green-600'>{titleDate}</span>
                            </>
                        )}
                    </h3>
                    <div className='space-y-2 px-1 *:bg-gray-100 dark:*:bg-gray-800 *:p-2 *:rounded rounded-md p-2'>
                        {allTopCustomerQuotation
                            ?.sort((a, b) => b.totalQuotations - a.totalQuotations)
                            .map((employee, index) => (
                                <div key={employee.customerId} className='flex items-center justify-between text-xs'>
                                    <div className='flex items-center gap-2'>
                                        <span className='w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-semibold text-[10px] shrink-0'>
                                            {index + 1}
                                        </span>
                                        <span className='font-medium'>{employee.customerName}</span>
                                    </div>
                                    <span className='font-semibold text-blue-600'>{employee.totalQuotations} báo giá</span>
                                </div>
                            ))}
                    </div>
                </CustomCard>

                {/* Thống kê nhân viên */}
                <CustomCard className='p-2'>
                    <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                        Top nhân viên xử lý báo giá
                        {titleDate && (
                            <>
                                <span className='mx-2 text-2xl text-green-600 animate-pulse'>•</span>
                                <span className='text-green-600'>{titleDate}</span>
                            </>
                        )}
                    </h3>
                    <div className='space-y-1.5 *:bg-gray-100 dark:*:bg-gray-800 *:p-2 *:rounded rounded-md p-2'>
                        {allTopEmployeeQuotation
                            ?.sort((a, b) => b.totalQuotations - a.totalQuotations)
                            .map((employee, index) => (
                                <div key={employee.employeeId} className='flex items-center justify-between text-xs'>
                                    <div className='flex items-center gap-2'>
                                        <span className='w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-semibold text-[10px] shrink-0'>
                                            {index + 1}
                                        </span>
                                        <span className='font-medium'>{employee.employeeName}</span>
                                    </div>
                                    <span className='font-semibold text-blue-600'>{employee.totalQuotations} báo giá</span>
                                </div>
                            ))}
                    </div>
                </CustomCard>
            </div>
        </div>
    )
}
