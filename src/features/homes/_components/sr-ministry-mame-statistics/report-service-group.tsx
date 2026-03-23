// components/DoubleBarChart.tsx
import { Bar, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, ComposedChart } from 'recharts'
import { Card, CardContent, CardHeader } from '~/shadcn/card'
import { homeApi } from '../../home.api'
import { useQuery } from '@tanstack/react-query'
import { formatCurrency } from '~/utils/format'
import { BarChart3, Loader2, FileDown } from 'lucide-react'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { Button } from '~/shadcn/button'

// const isLoading = false
// const isFetching = false
// const allReportServiceGroupRevenue = [
//     {
//         servGroupId: 1,
//         servGroupName: 'group 01',
//         totalAmount: 135098500,
//         completedQuotationCount: 22
//     },
//     {
//         servGroupId: 2,
//         servGroupName: 'group 02',
//         totalAmount: 125098500,
//         completedQuotationCount: 23
//     }
// ]

const ReportServiceGroup = () => {
    const {
        data: allReportServiceGroupRevenue,
        isLoading,
        isFetching
    } = useQuery({
        queryKey: ['get-report-service-group-revenue'],
        queryFn: () => homeApi.getReportServiceGroupRevenue()
    })
    const formatCount = (value: number) => `${value} đơn`

    return (
        <Card className='overflow-hidden py-3 rounded-sm shadow-none border-none gap-3 pb-0!'>
            <CardHeader className='px-3 py-0 flex flex-row items-center justify-between'>
                <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                    Thống kê Doanh thu nhóm dịch vụ
                </h3>
                <Button
                    variant='outline'
                    size='sm'
                    className='h-8 rounded! text-green-600 border-green-600 hover:bg-green-50 gap-2'
                    onClick={async () => {
                        if (!allReportServiceGroupRevenue || allReportServiceGroupRevenue.length === 0) return

                        const workbook = new ExcelJS.Workbook()
                        const worksheet = workbook.addWorksheet('Doanh thu nhóm dịch vụ')

                        // Header
                        const header = ['Nhóm dịch vụ', 'Số đơn hoàn thành', 'Tổng tiền']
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
                        allReportServiceGroupRevenue.forEach((item: any) => {
                            const row = worksheet.addRow([
                                item.servGroupName || '--',
                                item.completedQuotationCount || 0,
                                item.totalAmount || 0
                            ])
                            row.eachCell((cell, colNum) => {
                                cell.border = {
                                    top: { style: 'thin' },
                                    left: { style: 'thin' },
                                    bottom: { style: 'thin' },
                                    right: { style: 'thin' }
                                }
                                if (colNum > 1) {
                                    cell.alignment = { horizontal: 'right' }
                                    if (colNum === 3) {
                                        cell.numFmt = '#,##0'
                                    }
                                } else {
                                    cell.alignment = { horizontal: 'left' }
                                }
                            })
                        })

                        worksheet.getColumn(1).width = 30
                        worksheet.getColumn(2).width = 20
                        worksheet.getColumn(3).width = 20

                        const buffer = await workbook.xlsx.writeBuffer()
                        const blob = new Blob([buffer], {
                            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                        })
                        saveAs(blob, 'thong_ke_doanh_thu_nhom_dich_vu.xlsx')
                    }}
                    disabled={!allReportServiceGroupRevenue || allReportServiceGroupRevenue.length === 0}
                >
                    <FileDown size={16} />
                    Xuất Excel
                </Button>
            </CardHeader>

            <CardContent className='h-[280px] p-3 relative'>
                {isLoading ? (
                    <div className='flex h-full items-center justify-center'>
                        <Loader2 className='h-6 w-6 animate-spin text-blue-500' />
                    </div>
                ) : (
                    <>
                        {allReportServiceGroupRevenue && allReportServiceGroupRevenue?.length > 0 ? (
                            <div className='h-full w-full'>
                                <ResponsiveContainer width='100%' height='100%'>
                                    <ComposedChart
                                        data={allReportServiceGroupRevenue ?? []}
                                        margin={{ top: 20, right: 30, left: 20, bottom: 4 }}
                                    >
                                        <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' vertical={false} />

                                        <XAxis dataKey='servGroupName' height={32} tick={{ fontSize: 13 }} tickMargin={6} />

                                        <YAxis
                                            tick={{ fontSize: 11, fill: '#64748b' }}
                                            yAxisId='left'
                                            orientation='left'
                                            tickFormatter={formatCount}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 11, fill: '#64748b' }}
                                            yAxisId='right'
                                            orientation='right'
                                            tickFormatter={formatCurrency}
                                        />

                                        <Tooltip
                                            formatter={(value, name, props) => {
                                                // format theo dataKey
                                                if (props.dataKey === 'totalAmount') {
                                                    return [formatCurrency(value as number), 'Tổng tiền']
                                                }

                                                if (props.dataKey === 'completedQuotationCount') {
                                                    return [formatCount(value as number), 'Số đơn hoàn thành']
                                                }

                                                return [value, name]
                                            }}
                                            labelFormatter={(label) => `Nhóm: ${label}`}
                                            contentStyle={{
                                                backgroundColor: 'white',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '6px'
                                            }}
                                        />

                                        <Legend verticalAlign='top' height={36} />

                                        <Bar
                                            yAxisId='left'
                                            dataKey='completedQuotationCount'
                                            name='Số đơn hoàn thành'
                                            fill='#3b82f6'
                                            radius={[4, 4, 0, 0]}
                                            barSize={28}
                                        />

                                        <Bar
                                            yAxisId='right'
                                            dataKey='totalAmount'
                                            name='Tổng tiền'
                                            fill='#10b981'
                                            radius={[4, 4, 0, 0]}
                                            barSize={28}
                                        />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className='flex h-full flex-col items-center justify-center text-slate-400'>
                                <BarChart3 className='h-8 w-8 mb-2' />
                                <span className='text-sm'>Không có dữ liệu</span>
                            </div>
                        )}
                    </>
                )}

                {/* Hiệu ứng loading nhẹ khi đang refetch dữ liệu */}
                {isFetching && !isLoading && (
                    <div className='absolute top-2 right-2'>
                        <Loader2 className='h-3 w-3 animate-spin text-slate-300' />
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default ReportServiceGroup
