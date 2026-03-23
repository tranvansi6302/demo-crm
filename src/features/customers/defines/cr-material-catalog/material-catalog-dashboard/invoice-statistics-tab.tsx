import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { Calendar, FileDown } from 'lucide-react'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import { Input } from '~/shadcn/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/shadcn/table'
import { Button } from '~/shadcn/button'
import { materialApi } from '../material-catalog.api'
import { supplierApi } from '~/features/supplier/supplier.api'
import { Popover, PopoverContent, PopoverTrigger } from '~/shadcn/popover'
import { Calendar as CalendarComponent } from '~/shadcn/calendar'
import { format, parse, isValid, startOfDay, endOfDay } from 'date-fns'
import { CustomButton } from '~/components/customs/cus-button'
import LangText from '~/components/lang-text'

export function InvoiceStatisticsTab() {
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})
    const [supplierId, setSupplierId] = useState<number | undefined>(undefined)

    // Fetch suppliers for filter
    const { data: suppliers = [] } = useQuery({
        queryKey: ['suppliers-active'],
        queryFn: () => supplierApi.getAll({ isActived: 1 })
    })

    // Fetch data hóa đơn từ API
    const { data: invoiceData } = useQuery({
        queryKey: ['invoice-by-supplier', dateRange, supplierId],
        queryFn: () =>
            materialApi.getReportInvoiceBySupplier({
                startDate: dateRange?.from
                    ? Math.floor((startOfDay(dateRange.from).getTime() - dateRange.from.getTimezoneOffset() * 60000) / 1000)
                    : undefined,
                endDate: dateRange?.to
                    ? Math.floor((endOfDay(dateRange.to).getTime() - dateRange.to.getTimezoneOffset() * 60000) / 1000)
                    : undefined,
                supplierId: supplierId
            })
    })

    // Tính tổng tiền và số lượng hóa đơn
    const invoiceSummary = useMemo(() => {
        if (!invoiceData || invoiceData.length === 0) {
            return { totalAmount: 0, count: 0 }
        }
        const totalAmount = invoiceData.reduce((sum, item) => sum + (item.totalAmount || 0), 0)
        return { totalAmount, count: invoiceData.length }
    }, [invoiceData])

    const handleExportExcel = async () => {
        if (!invoiceData || invoiceData.length === 0) {
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Thống kê hóa đơn')

        // Add title
        worksheet.mergeCells('A1:D1')
        const titleCell = worksheet.getCell('A1')
        titleCell.value = 'THỐNG KÊ THEO HÓA ĐƠN'
        titleCell.font = { size: 14, bold: true, color: { argb: 'FF1F2937' } }
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
        worksheet.getRow(1).height = 30

        // Add headers
        const headerRow = worksheet.addRow(['Số hóa đơn', 'Ngày HĐ', 'Nhà cung cấp', 'Thành tiền'])

        // Style headers
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4B5563' }
        }
        headerRow.alignment = { horizontal: 'center', vertical: 'middle' }
        headerRow.height = 25

        // Add data
        invoiceData.forEach((item) => {
            const row = worksheet.addRow([
                item.invoiceCode || '--',
                item.invoiceDate || '--',
                item.supplierName || '--',
                item.totalAmount || 0
            ])

            // Align cells
            row.getCell(4).alignment = { horizontal: 'right' } // Thành tiền

            // Format currency column
            row.getCell(4).numFmt = '#,##0'
        })

        // Add summary row
        const summaryRow = worksheet.addRow(['', '', `Tổng cộng (${invoiceSummary.count} hóa đơn):`, invoiceSummary.totalAmount])
        summaryRow.font = { bold: true }
        summaryRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFF3F4F6' }
        }
        summaryRow.getCell(3).alignment = { horizontal: 'right' }
        summaryRow.getCell(4).alignment = { horizontal: 'right' }
        summaryRow.getCell(4).numFmt = '#,##0'

        // Set column widths
        worksheet.getColumn(1).width = 20 // Số hóa đơn
        worksheet.getColumn(2).width = 15 // Ngày HĐ
        worksheet.getColumn(3).width = 30 // Nhà cung cấp
        worksheet.getColumn(4).width = 18 // Thành tiền

        // Add borders to all cells
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber > 1) {
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
                        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
                    }
                })
            }
        })

        // Generate Excel file
        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const fileName = `thong-ke-hoa-don-${new Date().getTime()}.xlsx`
        saveAs(blob, fileName)
    }

    return (
        <div className='px-4 rounded bg-white dark:bg-[#18181b]'>
            <div className='flex flex-col md:flex-row items-center justify-between mb-3 gap-3'>
                <div className='flex items-center gap-3 flex-wrap justify-start w-full'>
                    <CusSelectDropdown
                        keyAll={true}
                        allLabel='Tất cả nhà cung cấp'
                        defaultLabel='Nhà cung cấp'
                        options={suppliers.map((s) => ({ id: s.id, name: s.name }))}
                        paramKey='supplierId'
                        selectedValue={supplierId}
                        onChange={(key, value) => setSupplierId(value ? Number(value) : undefined)}
                        className='min-w-[150px]'
                    />

                    <Popover>
                        <PopoverTrigger asChild>
                            <CustomButton
                                mode='soft'
                                size='sm'
                                className='gap-2 bg-white dark:bg-[#1E1E1E] border border-input h-9 px-3'
                            >
                                <Calendar className='h-4 w-4' />
                                {dateRange?.from ? (
                                    dateRange.to ? (
                                        <>
                                            {format(dateRange.from, 'dd/MM/yyyy')} - {format(dateRange.to, 'dd/MM/yyyy')}
                                        </>
                                    ) : (
                                        format(dateRange.from, 'dd/MM/yyyy')
                                    )
                                ) : (
                                    <span>Chọn ngày</span>
                                )}
                            </CustomButton>
                        </PopoverTrigger>
                        <PopoverContent className='w-auto p-0' align='end'>
                            <div className='flex items-center gap-2 p-3 border-b'>
                                <div className='grid gap-1'>
                                    <span className='text-[10px] uppercase font-bold text-gray-500'>Từ ngày</span>
                                    <Input
                                        className='h-8 w-[120px] text-xs'
                                        placeholder='dd/MM/yyyy'
                                        key={`from-${dateRange.from ? dateRange.from.getTime() : 'empty'}`}
                                        defaultValue={dateRange.from ? format(dateRange.from, 'dd/MM/yyyy') : ''}
                                        maxLength={10}
                                        onChange={(e) => {
                                            let val = e.target.value.replace(/\D/g, '')
                                            if (val.length > 8) val = val.slice(0, 8)
                                            if (val.length >= 5) {
                                                val = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`
                                            } else if (val.length >= 3) {
                                                val = `${val.slice(0, 2)}/${val.slice(2)}`
                                            }
                                            e.target.value = val

                                            if (val.length === 10) {
                                                const date = parse(val, 'dd/MM/yyyy', new Date())
                                                if (isValid(date)) {
                                                    setDateRange((prev) => ({ ...prev, from: date }))
                                                }
                                            }
                                        }}
                                    />
                                </div>
                                <div className='grid gap-1'>
                                    <span className='text-[10px] uppercase font-bold text-gray-500'>Đến ngày</span>
                                    <Input
                                        className='h-8 w-[120px] text-xs'
                                        placeholder='dd/MM/yyyy'
                                        key={`to-${dateRange.to ? dateRange.to.getTime() : 'empty'}`}
                                        defaultValue={dateRange.to ? format(dateRange.to, 'dd/MM/yyyy') : ''}
                                        maxLength={10}
                                        onChange={(e) => {
                                            let val = e.target.value.replace(/\D/g, '')
                                            if (val.length > 8) val = val.slice(0, 8)
                                            if (val.length >= 5) {
                                                val = `${val.slice(0, 2)}/${val.slice(2, 4)}/${val.slice(4)}`
                                            } else if (val.length >= 3) {
                                                val = `${val.slice(0, 2)}/${val.slice(2)}`
                                            }
                                            e.target.value = val

                                            if (val.length === 10) {
                                                const date = parse(val, 'dd/MM/yyyy', new Date())
                                                if (isValid(date)) {
                                                    setDateRange((prev) => ({ ...prev, to: date }))
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                            <CalendarComponent
                                mode='range'
                                selected={dateRange}
                                onSelect={(range) => setDateRange(range || {})}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>

                    {(supplierId || dateRange?.from || dateRange?.to) && (
                        <CustomButton
                            mode='soft'
                            size='sm'
                            color='error'
                            onClick={() => {
                                setSupplierId(undefined)
                                setDateRange({})
                            }}
                            className='gap-2 h-9 px-3'
                        >
                            <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                            </svg>
                            <LangText langKey='ERP_CR_COMMON_CLEAR_FILTER' />
                        </CustomButton>
                    )}

                    <Button
                        variant='outline'
                        size='sm'
                        onClick={handleExportExcel}
                        disabled={!invoiceData || invoiceData.length === 0}
                        className='h-9 rounded text-green-600 border-green-600 hover:bg-green-50 gap-2 ml-auto'
                    >
                        <FileDown className='h-4 w-4' />
                        Xuất Excel
                    </Button>
                </div>
            </div>
            <div className='overflow-x-auto'>
                <Table>
                    <TableHeader>
                        <TableRow className='bg-muted'>
                            <TableHead className='w-[200px]'>Nhà cung cấp</TableHead>
                            <TableHead className='w-[150px]'>Số hóa đơn</TableHead>
                            <TableHead className='w-[150px]'>Ngày HĐ</TableHead>
                            <TableHead className='w-[180px] text-right'>Thành tiền</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoiceData && invoiceData.length > 0 ? (
                            <>
                                {invoiceData.map((item, index) => (
                                    <TableRow key={`${item.invoiceCode}-${index}`}>
                                        <TableCell className='font-medium'>{item.supplierName}</TableCell>
                                        <TableCell className='text-sm text-blue-600'>{item.invoiceCode}</TableCell>
                                        <TableCell>{item.invoiceDate}</TableCell>

                                        <TableCell className='text-right font-medium'>
                                            {new Intl.NumberFormat('vi-VN', {
                                                style: 'currency',
                                                currency: 'VND'
                                            }).format(item.totalAmount)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow className='bg-muted/50 font-bold'>
                                    <TableCell colSpan={3} className='text-right'>
                                        Tổng cộng ({invoiceSummary.count} hóa đơn):
                                    </TableCell>
                                    <TableCell className='text-right'>
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(invoiceSummary.totalAmount)}
                                    </TableCell>
                                </TableRow>
                            </>
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className='text-center text-muted-foreground py-8'>
                                    Không có dữ liệu
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
