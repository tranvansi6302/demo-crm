import { useQuery } from '@tanstack/react-query'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { forwardRef, useImperativeHandle, useState } from 'react'

import { CustomPagination } from '~/components/customs/cus-pagination'
import { DataTable } from '~/components/customs/data-table'
import { formatDate } from '~/utils/format'

import { homeApi } from '../../home.api'
import type { QuotationDetailResType } from '../../home.type'
import { createColumns } from './columns'

export const DetailListTab = forwardRef(function DetailListTab(
    { start, end, titleDate }: { start: number; end: number; titleDate?: string },
    ref
) {
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(20)

    const { data: response } = useQuery({
        queryKey: ['get-report-quotation-detail', start, end, page, pageSize],
        queryFn: () => homeApi.getReportQuotationDetail(start, end, page, pageSize),
        enabled: !!start && !!end
    })

    const items = Array.isArray(response) ? response : response?.items || []
    const totalCount = response?.totalItems || 0

    const columns = createColumns()

    const handlePageChange = (newPage: number) => {
        setPage(newPage)
    }

    const handleExportExcel = async () => {
        if (!start || !end) {
            return
        }

        const allDataResponse = await homeApi.getReportQuotationDetail(start, end, 1, 999999)
        const allItems = Array.isArray(allDataResponse) ? allDataResponse : allDataResponse?.items || []

        if (allItems.length === 0) {
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Danh sách chi tiết')

        worksheet.mergeCells('A1:U1')
        const titleCell = worksheet.getCell('A1')
        titleCell.value = `DANH SÁCH CHI TIẾT BÁO GIÁ${titleDate ? ` - ${titleDate}` : ''}`
        titleCell.font = { size: 14, bold: true, color: { argb: 'FF1F2937' } }
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
        worksheet.getRow(1).height = 30

        const headers = [
            'Stt',
            'Mkh',
            'Mkh tkm',
            'Tên kh',
            'Doanh thu',
            'Số tiền vat',
            'Số mẫu nhận',
            'Ngày trả kết quả',
            'Thầu phụ',
            'Gửi thầu',
            'Vat',
            'Giá',
            'Số tiền sau giảm giá',
            'Số tiền giảm giá',
            'Chiết khấu %',
            'Test nhanh/ test khẩn',
            'Phụ phí',
            'Chi phí khác',
            'Chi phí công bố',
            'Giá phải thu của khách',
            'Bb bg'
        ]
        const headerRow = worksheet.addRow(headers)

        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4B5563' }
        }
        headerRow.alignment = { horizontal: 'center', vertical: 'middle' }
        headerRow.height = 25

        allItems.forEach((item: QuotationDetailResType, index: number) => {
            const row = worksheet.addRow([
                index + 1,
                item.customerCode || '--',
                item.srCode || '--',
                item.customerName || '--',
                item.groupTotalBeforeTax || 0,
                item.taxAmount || 0,
                item.sampleCounts || '--',
                item.returnDate ? formatDate(item.returnDate) : '--',
                item.totalSubcontractPrice || 0,
                item.totalContractorPrice || 0,
                item.taxValue || 0,
                item.groupSubTotal || 0,
                item.groupAmountAfterDiscount || 0,
                item.groupDiscount || 0,
                item.discountRate || 0,
                (item.fastTestAmount || 0) + (item.urgentTestAmount || 0),
                item.surchargeAmount || 0,
                item.taxValue === 8 ? item.groupTotalBeforeTax || 0 : 0,
                item.quotationPublicationCost || 0,
                item.amountReceivable || 0,
                item.quotationCode || ''
            ])

            row.eachCell((cell, colNumber) => {
                if ([1, 2, 3].includes(colNumber)) {
                    cell.alignment = { horizontal: 'center' }
                } else if ([5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].includes(colNumber)) {
                    cell.alignment = { horizontal: 'right' }
                    if (colNumber !== 7 && colNumber !== 15) {
                        cell.numFmt = '#,##0'
                    }
                } else {
                    cell.alignment = { horizontal: 'left' }
                }
            })
        })

        worksheet.getColumn(1).width = 5
        worksheet.getColumn(2).width = 15
        worksheet.getColumn(3).width = 18
        worksheet.getColumn(4).width = 25
        worksheet.getColumn(5).width = 15
        worksheet.getColumn(6).width = 15
        worksheet.getColumn(7).width = 12
        worksheet.getColumn(8).width = 16
        worksheet.getColumn(9).width = 15
        worksheet.getColumn(10).width = 15
        worksheet.getColumn(11).width = 10
        worksheet.getColumn(12).width = 15
        worksheet.getColumn(13).width = 18
        worksheet.getColumn(14).width = 18
        worksheet.getColumn(15).width = 10
        worksheet.getColumn(16).width = 18
        worksheet.getColumn(17).width = 15
        worksheet.getColumn(18).width = 15
        worksheet.getColumn(19).width = 18
        worksheet.getColumn(20).width = 22
        worksheet.getColumn(21).width = 20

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

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const fileName = `danh-sach-chi-tiet-bao-gia${titleDate ? `-${titleDate.replace(/\s+/g, '-')}` : ''}.xlsx`
        saveAs(blob, fileName)
    }

    useImperativeHandle(ref, () => ({
        exportExcel: handleExportExcel
    }))

    return (
        <div className='relative'>
            <DataTable columns={columns} data={items} />

            <div className='flex justify-end'>
                <CustomPagination page={page} pageSize={pageSize} totalItems={totalCount} onPageChange={handlePageChange} />
            </div>
        </div>
    )
})
