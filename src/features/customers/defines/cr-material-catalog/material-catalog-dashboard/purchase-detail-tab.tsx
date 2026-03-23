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

export function PurchaseDetailTab() {
    const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})
    const [supplierId, setSupplierId] = useState<number | undefined>(undefined)

    // Fetch suppliers for filter
    const { data: suppliers = [] } = useQuery({
        queryKey: ['suppliers-active'],
        queryFn: () => supplierApi.getAll({ isActived: 1 })
    })

    // Fetch data chi tiết hóa đơn nhập hàng with filters
    const { data: purchaseDetailData } = useQuery({
        queryKey: ['purchase-detail-statistic', dateRange, supplierId],
        queryFn: () =>
            materialApi.getReportPurchaseDetailStatistic({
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
        if (!purchaseDetailData || purchaseDetailData.length === 0) {
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Chi tiết hóa đơn')

        const headers = [
            'Tháng',
            'Số HĐ',
            'Ngày HĐ',
            'Nhà cung cấp',
            'Mã HH',
            'Hàng hóa',
            'ĐVT',
            'Đơn giá',
            'SL',
            'Tiền chưa VAT',
            'Thuế suất',
            'Số tiền thuế',
            'Thành tiền gồm VAT',
            'Tổng tiền hóa đơn'
        ]

        // Add Header
        const headerRow = worksheet.addRow(headers)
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

        // Set column widths
        worksheet.columns = [
            { width: 10 }, // Tháng
            { width: 15 }, // Số HĐ
            { width: 15 }, // Ngày HĐ
            { width: 25 }, // Nhà cung cấp
            { width: 15 }, // Mã HH
            { width: 25 }, // Hàng hóa
            { width: 10 }, // ĐVT
            { width: 15 }, // Đơn giá
            { width: 10 }, // SL
            { width: 18 }, // Tiền chưa VAT
            { width: 10 }, // Thuế suất
            { width: 15 }, // Số tiền thuế
            { width: 18 }, // Thành tiền gồm VAT
            { width: 20 } // Tổng tiền hóa đơn
        ]

        // Add Data
        purchaseDetailData.forEach((item) => {
            const row = worksheet.addRow([
                item.monthValue || '',
                item.invoiceCount || '',
                item.invoiceDateText || '',
                item.supplierName || '',
                item.productCode || '',
                item.productName || '',
                item.unitName || '',
                item.importPrice || 0,
                item.quantity || 0,
                item.amountNoVat || 0,
                item.taxPercent || 0,
                item.taxAmount || 0,
                item.amountWithVat || 0,
                item.invoiceTotal || 0
            ])

            // Format Cells
            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }

                // Cột tiền (8, 10, 12, 13, 14) + SL (9)
                if ([8, 9, 10, 12, 13, 14].includes(colNumber)) {
                    cell.numFmt = '#,##0'
                    cell.alignment = { vertical: 'middle', horizontal: 'right' }
                }
                // Cột Thuế suất (11)
                else if (colNumber === 11) {
                    cell.numFmt = '0"%"'
                    cell.alignment = { vertical: 'middle', horizontal: 'center' }
                }
                // Các cột text canh giữa hoặc trái
                else if ([1, 2, 7].includes(colNumber)) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' }
                } else {
                    cell.alignment = { vertical: 'middle', horizontal: 'left' }
                }
            })
        })

        // Xuất file
        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `Chi_tiet_hoa_don_nhap_hang_${new Date().toISOString().split('T')[0]}.xlsx`)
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
                        disabled={!purchaseDetailData || purchaseDetailData.length === 0}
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
                            <TableHead className='w-[100px]'>Tháng</TableHead>
                            <TableHead className='w-[120px]'>Số HĐ</TableHead>
                            <TableHead className='w-[110px]'>Ngày HĐ</TableHead>
                            <TableHead className='w-[200px]'>Nhà cung cấp</TableHead>
                            <TableHead className='w-[100px]'>Mã HH</TableHead>
                            <TableHead className='w-[180px]'>Hàng hóa</TableHead>
                            <TableHead className='w-[80px]'>ĐVT</TableHead>
                            <TableHead className='w-[100px] text-right'>Đơn giá</TableHead>
                            <TableHead className='w-[80px] text-right'>SL</TableHead>
                            <TableHead className='w-[120px] text-right'>Tiền chưa VAT</TableHead>
                            <TableHead className='w-[80px] text-right'>Thuế suất</TableHead>
                            <TableHead className='w-[120px] text-right'>Số tiền thuế</TableHead>
                            <TableHead className='w-[120px] text-right'>Thành tiền gồm VAT</TableHead>
                            <TableHead className='w-[120px] text-right'>Tổng tiền hóa đơn</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {purchaseDetailData && purchaseDetailData.length > 0 ? (
                            purchaseDetailData.map((item, index) => (
                                <TableRow key={`${item.invoiceCount}-${item.productCode}-${index}`}>
                                    <TableCell className='text-sm'> {item.monthValue}</TableCell>
                                    <TableCell className='text-sm text-blue-600'>{item.invoiceCount}</TableCell>
                                    <TableCell className='text-sm'>{item.invoiceDateText}</TableCell>
                                    <TableCell className='font-medium text-sm'>{item?.shortName || item.supplierName}</TableCell>
                                    <TableCell className='text-sm'>{item.productCode}</TableCell>
                                    <TableCell className='text-sm'>{item.productName}</TableCell>
                                    <TableCell className='text-sm'>{item.unitName || '--'}</TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN').format(item.importPrice)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm'>{item.quantity}</TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN').format(item.amountNoVat)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm'>{item.taxPercent}%</TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN').format(item.taxAmount)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm'>
                                        {new Intl.NumberFormat('vi-VN').format(item.amountWithVat)}
                                    </TableCell>
                                    <TableCell className='text-right font-medium text-sm'>
                                        {new Intl.NumberFormat('vi-VN', {
                                            style: 'currency',
                                            currency: 'VND'
                                        }).format(item.invoiceTotal)}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={14} className='text-center text-muted-foreground py-8'>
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
