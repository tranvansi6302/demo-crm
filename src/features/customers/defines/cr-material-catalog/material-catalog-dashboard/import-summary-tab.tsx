import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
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

export function ImportSummaryTab() {
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})
    const [supplierId, setSupplierId] = useState<number | undefined>(undefined)

    // Fetch suppliers for filter
    const { data: suppliers = [] } = useQuery({
        queryKey: ['suppliers-active'],
        queryFn: () => supplierApi.getAll({ isActived: 1 })
    })

    // Fetch data thống kê kho nhập
    const { data: importSummaryData } = useQuery({
        queryKey: ['warehouse-import-summary', dateRange, supplierId],
        queryFn: () =>
            materialApi.getReportWarehouseImportSummary({
                startDate: dateRange?.from
                    ? Math.floor((startOfDay(dateRange.from).getTime() - dateRange.from.getTimezoneOffset() * 60000) / 1000)
                    : undefined,
                endDate: dateRange?.to
                    ? Math.floor((endOfDay(dateRange.to).getTime() - dateRange.to.getTimezoneOffset() * 60000) / 1000)
                    : undefined,
                supplierId: supplierId
            })
    })

    const handleExportExcel = async () => {
        if (!importSummaryData || importSummaryData.length === 0) return

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Thống kê nhập')

        // Define columns
        const headers = ['STT', 'Mã HH', 'Loại HH', 'Tên HH', 'SL Nhập', 'Thành tiền', 'Tiền thuế', 'Tổng tiền']
        const headerRow = worksheet.addRow(headers)

        // Style header
        headerRow.font = { bold: true }
        headerRow.eachCell((cell) => {
            cell.alignment = { vertical: 'middle', horizontal: 'center' }
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        })
        worksheet.getColumn(1).width = 5
        worksheet.getColumn(2).width = 15
        worksheet.getColumn(3).width = 15
        worksheet.getColumn(4).width = 30
        worksheet.getColumn(5).width = 10
        worksheet.getColumn(6).width = 15
        worksheet.getColumn(7).width = 15
        worksheet.getColumn(8).width = 18

        // Add data
        importSummaryData.forEach((item, index) => {
            const row = worksheet.addRow([
                index + 1,
                item.productCode,
                item.categoryName,
                item.productName,
                item.importQuantity,
                item.totalBuyPrice,
                item.totalTaxAmount,
                item.totalAmount
            ])

            // Check if productCode is duplicate with previous or next item
            const isDuplicate =
                (index > 0 && item.productCode === importSummaryData[index - 1].productCode) ||
                (index < importSummaryData.length - 1 && item.productCode === importSummaryData[index + 1].productCode)

            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                if ([1, 2, 3, 5].includes(colNumber)) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' }
                } else if ([6, 7, 8].includes(colNumber)) {
                    cell.numFmt = '#,##0'
                    cell.alignment = { vertical: 'middle', horizontal: 'right' }
                } else {
                    cell.alignment = { vertical: 'middle', horizontal: 'left' }
                }

                // Highlight duplicate productCode with red background
                if (colNumber === 2 && isDuplicate) {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFF0000' }
                    }
                    cell.font = { color: { argb: 'FFFFFFFF' } } // White text for better contrast
                }
            })
        })

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `Thong_ke_nhap_hang_${new Date().toISOString().split('T')[0]}.xlsx`)
    }

    return (
        <div className='px-4 rounded bg-white dark:bg-[#18181b]'>
            <div className='flex flex-col md:flex-row items-center justify-between mb-3 gap-3'>
                <div className='flex items-center gap-3 flex-wrap justify-start w-full'>
                    <CusSelectDropdown
                        keyAll={true}
                        allLabel='Tất cả nhà cung cấp'
                        defaultLabel='Nhà cung cấp'
                        options={suppliers.map((s: any) => ({
                            id: s.id,
                            name: s.supplierName || s.name
                        }))}
                        selectedValue={supplierId}
                        onChange={(_key, value) => setSupplierId(Number(value))}
                        className='min-w-[200px]'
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
                            <div className='p-3 border-b flex items-center justify-between gap-2'>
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
                        disabled={!importSummaryData || importSummaryData.length === 0}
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
                            <TableHead className='w-[60px] text-center'>STT</TableHead>
                            <TableHead className='w-[100px]'>Mã HH</TableHead>
                            <TableHead className='w-[150px]'>Loại HH</TableHead>
                            <TableHead className='w-[200px]'>Tên HH</TableHead>
                            <TableHead className='w-[100px] text-right'>SL Nhập</TableHead>
                            <TableHead className='w-[150px] text-right'>Thành tiền</TableHead>
                            <TableHead className='w-[150px] text-right'>Tiền thuế</TableHead>
                            <TableHead className='w-[150px] text-right'>Tổng tiền</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {importSummaryData && importSummaryData.length > 0 ? (
                            importSummaryData.map((item, index) => (
                                <TableRow key={`${item.productCode}-${index}`}>
                                    <TableCell className='text-center'>{item.rowNumber}</TableCell>
                                    <TableCell className='text-sm font-medium'>{item.productCode}</TableCell>
                                    <TableCell className='text-sm'>{item.categoryName}</TableCell>
                                    <TableCell className='text-sm'>{item.productName}</TableCell>
                                    <TableCell className='text-right text-sm'>{item.importQuantity}</TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(item.totalBuyPrice)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(item.totalTaxAmount)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm font-medium'>
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(item.totalAmount)}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={8} className='text-center text-muted-foreground py-8'>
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
