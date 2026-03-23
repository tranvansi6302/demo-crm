import { useQuery } from '@tanstack/react-query'
import { homeApi } from '../home.api'
import { Card, CardContent, CardHeader } from '~/shadcn/card'
import { BarChart3, Loader2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCurrency } from '~/utils/format'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { Button } from '~/shadcn/button'
import { FileDown } from 'lucide-react'
import { startOfMonth, endOfMonth } from 'date-fns'

const ContractorStatistics = ({ start, end, titleDate }: { start: number; end: number; titleDate?: string }) => {
    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['categoryAnalysis', start, end],
        queryFn: async () => {
            return homeApi.getReportContractorRevenue(start, end)
        },
        // Map data theo format của Recharts
        select: (rawData) => {
            const chartData = rawData.map((item) => ({
                name: item.qdContractorName,
                value: item.qdContractorPriceCounts
            }))

            // Tính tổng số lượng từ dữ liệu trả về
            const total = chartData.reduce((acc, curr) => acc + curr.value, 0)

            return { chartData, total }
        },
        enabled: !!start && !!end
    })

    const handleExportExcel = async () => {
        if (!start) return

        const currentYear = new Date(start * 1000).getFullYear()

        // 1. Gọi API lấy dữ liệu 12 tháng
        const promises = Array.from({ length: 12 }, (_, i) => {
            const firstDay = startOfMonth(new Date(currentYear, i, 1))
            const lastDay = endOfMonth(new Date(currentYear, i, 1))

            const startSec = Math.floor(firstDay.getTime() / 1000)
            const endSec = Math.floor(lastDay.getTime() / 1000)

            return homeApi.getReportContractorRevenue(startSec, endSec)
        })

        try {
            const results = await Promise.all(promises)

            // 2. Tổng hợp dữ liệu
            // Map<contractorName, { name, t1..t12, total }>
            const aggregator = new Map<string, any>()
            const monthlyTotals = Array(12).fill(0)
            let grandTotal = 0

            results.forEach((monthData, monthIndex) => {
                const monthKey = `t${monthIndex + 1}` // t1, t2...
                if (monthData) {
                    monthData.forEach((item) => {
                        const name = item.qdContractorName
                        const val = item.qdContractorPriceCounts || 0

                        if (!aggregator.has(name)) {
                            aggregator.set(name, { name, total: 0 })
                        }
                        const record = aggregator.get(name)
                        record[monthKey] = (record[monthKey] || 0) + val
                        record.total += val

                        monthlyTotals[monthIndex] += val
                        grandTotal += val
                    })
                }
            })

            const sortedData = Array.from(aggregator.values()).sort((a, b) => b.total - a.total)

            // 3. Tạo Excel
            const workbook = new ExcelJS.Workbook()
            const worksheet = workbook.addWorksheet(`Thống kê thầu ${currentYear}`)

            // Defines Columns
            // Col 1: Name, Col 2-13: T01-T12, Col 14: Total
            const headers = [
                'TÊN THẦU',
                'T01',
                'T02',
                'T03',
                'T04',
                'T05',
                'T06',
                'T07',
                'T08',
                'T09',
                'T10',
                'T11',
                'T12',
                'Tổng'
            ]

            const headerRow = worksheet.addRow(headers)
            headerRow.font = { bold: true }
            headerRow.eachCell((cell, colNum) => {
                cell.alignment = { vertical: 'middle', horizontal: 'center' }
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                // Col Total (14) Header Yellow
                if (colNum === 14) {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFFF00' } // Yellow
                    }
                }
            })

            // Column Widths
            worksheet.getColumn(1).width = 20
            for (let i = 2; i <= 13; i++) {
                worksheet.getColumn(i).width = 12
            }
            worksheet.getColumn(14).width = 16

            // Add Data Rows
            sortedData.forEach((item) => {
                const rowValues = [item.name]
                for (let i = 1; i <= 12; i++) {
                    const mk = `t${i}`
                    rowValues.push(item[mk] || '') // Value or empty string if 0? Image shows spaces for empty months? Or explicit 0?
                    // Image: "1,242,000", empty for others. So push val or null/empty.
                    // item[mk] is number or undefined.
                    // If undefined/0 -> empty string?
                    // Logic: item[mk] might be undefined.
                }
                rowValues.push(item.total)

                const row = worksheet.addRow(rowValues)

                // Style Data Cells
                row.eachCell((cell, colNum) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    }

                    if (colNum > 1) {
                        // Numbers
                        const val = cell.value
                        if (!val) {
                            cell.value = null // Empty
                        } else {
                            cell.numFmt = '#,##0'
                        }
                        cell.alignment = { vertical: 'middle', horizontal: 'right' }
                    }

                    // Col Total Yellow
                    if (colNum === 14) {
                        cell.font = { bold: true }
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFFFFF00' }
                        }
                    }
                })
            })

            // Add Summary Row (Footer)
            const summaryValues = ['Tổng']
            monthlyTotals.forEach((t) => summaryValues.push(t || 0)) // if 0 -> '-'? Image: '-' if 0.
            // Let's keep numbers for now and use format.
            summaryValues.push(grandTotal)

            const summaryRow = worksheet.addRow(summaryValues)
            summaryRow.font = { bold: true }

            // Style Summary Row (Yellow Background for ALL cells)
            summaryRow.eachCell((cell, colNum) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFFF00' } // Yellow
                }

                if (colNum > 1) {
                    const val = cell.value
                    if (val === 0 || val === '0') {
                        cell.value = '-'
                        cell.alignment = { vertical: 'middle', horizontal: 'center' }
                    } else {
                        cell.numFmt = '#,##0'
                        cell.alignment = { vertical: 'middle', horizontal: 'right' }
                    }
                }
            })

            // Save
            const buffer = await workbook.xlsx.writeBuffer()
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
            saveAs(blob, `Thong_ke_thau_${currentYear}.xlsx`)
        } catch (error) {
            console.error('Export failed', error)
        }
    }

    return (
        <Card className='overflow-hidden py-3 rounded-sm shadow-none border-none gap-3'>
            <CardHeader className='px-3 py-0 flex flex-row items-center justify-between'>
                <div className='flex items-center gap-2'>
                    <h3 className='font-bold text-[15px] text-gray-600 uppercase flex items-center'>
                        Thống kê thầu theo tháng
                        {titleDate && (
                            <>
                                <span className='mx-2 text-2xl text-green-600 animate-pulse'>•</span>
                                <span className='text-green-600'>{titleDate}</span>
                            </>
                        )}
                    </h3>
                </div>
                <Button
                    variant='outline'
                    size='sm'
                    className='h-8 rounded! text-green-600 border-green-600 hover:bg-green-50 gap-2'
                    onClick={handleExportExcel}
                    disabled={isLoading}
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
                        {data?.chartData && data?.chartData?.length > 0 ? (
                            <ResponsiveContainer width='100%' height='100%'>
                                <BarChart
                                    data={data?.chartData || []}
                                    // margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
                                    margin={{ top: 20, right: 20, left: 20, bottom: 40 }}
                                >
                                    <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#f1f5f9' />
                                    <XAxis
                                        dataKey='name'
                                        label={{
                                            value: 'Tên nhà thầu',
                                            position: 'bottom', // rõ ràng hơn insideBottom
                                            offset: 10,
                                            fill: '#64748b',
                                            fontSize: 12
                                        }}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        interval={0} // Hiển thị đầy đủ tên các cột
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        label={{
                                            value: 'Số tiền',
                                            angle: -90,
                                            position: 'left',
                                            offset: 10,
                                            fill: '#64748b',
                                            fontSize: 12
                                        }}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc', radius: 4 }}
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                return (
                                                    <div className='bg-white p-2 border rounded-md shadow-sm text-xs'>
                                                        <p className='font-bold text-slate-700'>{payload[0].payload.name}</p>
                                                        <p className='text-blue-600'>
                                                            Số tiền:{' '}
                                                            {payload[0].value ? formatCurrency(Number(payload[0].value)) : 0}
                                                        </p>
                                                    </div>
                                                )
                                            }
                                            return null
                                        }}
                                    />
                                    <Bar dataKey='value' fill='#3b82f6' radius={[4, 4, 0, 0]} barSize={40}>
                                        {data?.chartData?.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#60a5fa'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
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

export default ContractorStatistics
