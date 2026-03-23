import { useMemo } from 'react'
import { CustomCard } from '~/components/customs/cus-card'
import { CHART_COLORS, CustomPieChart } from '~/components/customs/cus-chart'
import { homeApi } from '../../home.api'
import { useQuery } from '@tanstack/react-query'
import ReportServiceGroup from './report-service-group'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { Button } from '~/shadcn/button'
import { FileDown } from 'lucide-react'

function SrMinistryMameStatistics() {
    const {
        data: allSampleReceiptMinistryReport,
        isLoading,
        error
    } = useQuery({
        queryKey: ['get-sample-receipt-ministry-report'],
        queryFn: () => homeApi.getSampleReceiptMinistryReport()
    })

    const PieChart = useMemo(() => {
        return allSampleReceiptMinistryReport && allSampleReceiptMinistryReport.length > 0
            ? allSampleReceiptMinistryReport.map((item, index) => ({
                  name: item.srMinistryName || 'Chưa có thông tin',
                  value: item.receiptCounts,
                  color: CHART_COLORS.blue[index % CHART_COLORS.blue.length] || CHART_COLORS.blue[0]
              }))
            : [{ name: 'Trống', value: 1, color: '#e5e7eb' }]
    }, [allSampleReceiptMinistryReport])

    return (
        <div className='grid grid-cols-11 gap-3'>
            <CustomCard className='p-3 flex flex-col col-span-3'>
                <div className='flex items-center justify-between w-full mb-2'>
                    <h3 className='font-bold text-[15px] text-gray-600 uppercase'>Thống kê bộ ngành</h3>
                    <Button
                        variant='outline'
                        size='icon'
                        title='Xuất Excel'
                        className='h-6 w-6 rounded-full text-green-600 border-green-600 hover:bg-green-50'
                        onClick={async () => {
                            if (!allSampleReceiptMinistryReport || allSampleReceiptMinistryReport.length === 0) return

                            const workbook = new ExcelJS.Workbook()
                            const worksheet = workbook.addWorksheet('Thống kê bộ ngành')

                            // Header
                            const header = ['Tên bộ ngành', 'Số lượng']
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
                            allSampleReceiptMinistryReport.forEach((item) => {
                                const row = worksheet.addRow([
                                    item.srMinistryName || 'Chưa có thông tin',
                                    item.receiptCounts || 0
                                ])
                                row.eachCell((cell, colNum) => {
                                    cell.border = {
                                        top: { style: 'thin' },
                                        left: { style: 'thin' },
                                        bottom: { style: 'thin' },
                                        right: { style: 'thin' }
                                    }
                                    if (colNum === 2) {
                                        cell.alignment = { horizontal: 'right' }
                                    } else {
                                        cell.alignment = { horizontal: 'left' }
                                    }
                                })
                            })

                            worksheet.getColumn(1).width = 30
                            worksheet.getColumn(2).width = 15

                            const buffer = await workbook.xlsx.writeBuffer()
                            const blob = new Blob([buffer], {
                                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                            })
                            saveAs(blob, 'thong_ke_bo_nganh.xlsx')
                        }}
                        disabled={!allSampleReceiptMinistryReport || allSampleReceiptMinistryReport.length === 0}
                    >
                        <FileDown size={14} />
                    </Button>
                </div>
                <CustomCard className='flex flex-col flex-1 justify-center'>
                    {isLoading ? (
                        <div className='flex items-center justify-center h-[200px]'>
                            <div className='text-xs text-muted-foreground'>Đang tải...</div>
                        </div>
                    ) : error ? (
                        <div className='flex items-center justify-center h-[200px]'>
                            <div className='text-xs text-red-500'>Lỗi tải dữ liệu</div>
                        </div>
                    ) : (
                        <div className='flex items-start gap-4'>
                            {/* Chart - Left */}
                            <div className='shrink-0 pt-1'>
                                <CustomPieChart data={PieChart} size={160} />
                            </div>

                            {/* Legend - Right (Limited height with scroll) */}
                            <div className='flex-1 min-w-0 max-h-[160px] overflow-y-auto custom-scrollbar pr-1'>
                                <div className='space-y-2'>
                                    {PieChart.map((item, index) => (
                                        <div
                                            key={index}
                                            className='flex items-center justify-between text-xs group hover:bg-gray-50 dark:hover:bg-gray-800/50 p-1 rounded transition-colors'
                                        >
                                            <div className='flex items-center gap-1.5 flex-1 min-w-0'>
                                                <div
                                                    className='w-2.5 h-2.5 rounded-full shrink-0'
                                                    style={{ backgroundColor: item.color }}
                                                />
                                                <span
                                                    className='truncate text-gray-600 dark:text-gray-400 font-medium'
                                                    title={item.name}
                                                >
                                                    {item.name}
                                                </span>
                                            </div>
                                            <span className='font-semibold text-gray-800 dark:text-gray-200 ml-1.5 shrink-0'>
                                                {item.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </CustomCard>
            </CustomCard>
            <div className='col-span-8'>
                <ReportServiceGroup />
            </div>
        </div>
    )
}

export default SrMinistryMameStatistics
