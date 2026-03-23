import { useQuery } from '@tanstack/react-query'
import { DataTable } from '~/components/customs/data-table'

import { endOfMonth, startOfMonth } from 'date-fns'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { forwardRef, useImperativeHandle } from 'react'

import { homeApi } from '../../home.api'
import { createColumns } from './columns'

export const CustomerPriceQuotationStatistics = forwardRef(function CustomerPriceQuotationStatistics(
    { start, end }: { start: number; end: number; titleDate?: string },
    ref
) {
    const { data: items } = useQuery({
        queryKey: ['get-customer-revenue-by-quotation', start, end],
        queryFn: () => homeApi.getCustomerRevenueByQuotation(start, end),
        enabled: !!start && !!end
    })

    const columns = createColumns()

    const handleExportExcel = async () => {
        if (!start) return

        const currentYear = new Date(start * 1000).getFullYear()

        // 1. Fetch 12 months data
        const promises = Array.from({ length: 12 }, (_, i) => {
            const firstDay = startOfMonth(new Date(currentYear, i, 1))
            const lastDay = endOfMonth(new Date(currentYear, i, 1))

            const startSec = Math.floor(firstDay.getTime() / 1000)
            const endSec = Math.floor(lastDay.getTime() / 1000)

            return homeApi.getCustomerRevenueByQuotation(startSec, endSec)
        })

        try {
            const results = await Promise.all(promises)

            // 2. Aggregate Data
            // Map<customerId, { name, t1..t12, total }>
            const aggregator = new Map<number, any>()
            const monthlyTotals = Array(12).fill(0)
            let grandTotal = 0

            results.forEach((monthData, monthIndex) => {
                const monthKey = `t${monthIndex + 1}`
                if (monthData) {
                    monthData.forEach((item) => {
                        const id = item.customerId
                        const name = item.customerName
                        const val = item.totalRevenue || 0

                        if (!aggregator.has(id)) {
                            aggregator.set(id, { name, total: 0 })
                        }
                        const record = aggregator.get(id)
                        record[monthKey] = (record[monthKey] || 0) + val
                        record.total += val

                        monthlyTotals[monthIndex] += val
                        grandTotal += val
                    })
                }
            })

            const sortedData = Array.from(aggregator.values()).sort((a, b) => b.total - a.total)

            // 3. Create Excel
            const workbook = new ExcelJS.Workbook()
            const worksheet = workbook.addWorksheet(`Thống kê khách hàng ${currentYear}`)

            // Headers
            const headers = [
                'KHÁCH HÀNG',
                'THÁNG 01',
                'THÁNG 02',
                'THÁNG 03',
                'THÁNG 04',
                'THÁNG 05',
                'THÁNG 06',
                'THÁNG 07',
                'THÁNG 08',
                'THÁNG 09',
                'THÁNG 10',
                'THÁNG 11',
                'THÁNG 12',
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

                if (colNum === 14) {
                    // Total Column Header Yellow
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFFFF00' }
                    }
                }
            })

            // Columns Width
            worksheet.getColumn(1).width = 40 // Client Name
            for (let i = 2; i <= 13; i++) {
                worksheet.getColumn(i).width = 15
            }
            worksheet.getColumn(14).width = 20

            // Data Rows
            sortedData.forEach((item) => {
                const rowValues = [item.name]
                for (let i = 1; i <= 12; i++) {
                    const mk = `t${i}`
                    rowValues.push(item[mk] || '')
                }
                rowValues.push(item.total)

                const row = worksheet.addRow(rowValues)

                row.eachCell((cell, colNum) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    }

                    if (colNum > 1) {
                        const val = cell.value
                        if (!val) {
                            cell.value = null
                        } else {
                            cell.numFmt = '#,##0'
                        }
                        cell.alignment = { vertical: 'middle', horizontal: 'right' }
                    }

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

            // Summary Row
            const summaryValues = ['Tổng']
            monthlyTotals.forEach((t) => summaryValues.push(t || 0))
            summaryValues.push(grandTotal)

            const summaryRow = worksheet.addRow(summaryValues)
            summaryRow.font = { bold: true }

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
                    fgColor: { argb: 'FFFFFF00' }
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
                } else {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' }
                }
            })

            // Fix Data Cells '-' display if value is missing/zero
            worksheet.eachRow((row, rowNum) => {
                if (rowNum > 1 && rowNum < worksheet.rowCount) {
                    row.eachCell((cell, colNum) => {
                        if (colNum > 1) {
                            const val = cell.value
                            if (!val || val === 0) {
                                cell.value = '-'
                                cell.alignment = { vertical: 'middle', horizontal: 'center' }
                            }
                        }
                    })
                }
            })

            const buffer = await workbook.xlsx.writeBuffer()
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
            saveAs(blob, `Thong_ke_khach_hang_theo_bao_gia_${currentYear}.xlsx`)
        } catch (error) {
            console.error(error)
        }
    }

    useImperativeHandle(ref, () => ({
        exportExcel: handleExportExcel
    }))

    return (
        <div className='space-y-2'>
            <DataTable columns={columns} data={items || []} />
        </div>
    )
})
