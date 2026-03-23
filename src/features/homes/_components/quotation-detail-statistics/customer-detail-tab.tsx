import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { forwardRef, useImperativeHandle } from 'react'

import { DataTable } from '~/components/customs/data-table'
import type { CustomerDetailResType } from '~/features/homes/home.type'

import { homeApi } from '../../home.api'

export const CustomerDetailTab = forwardRef(function CustomerDetailTab({ start, end }: { start: number; end: number }, ref) {
    const { data: customerDetailItems } = useQuery({
        queryKey: ['get-report-customer-detail', start, end],
        queryFn: () => homeApi.getReportCustomerDetail(start, end),
        enabled: !!start && !!end
    })

    const handleExportCustomerDetailExcel = async () => {
        if (!customerDetailItems || customerDetailItems.length === 0) return

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Danh sách khách hàng chi tiết')

        const headers = ['Stt', 'Mã Kh', 'Tên Kh', 'Tổng báo giá', 'Tổng hoàn thành', 'Tổng tiền']
        const headerRow = worksheet.addRow(headers)
        headerRow.font = { bold: true }

        let totalRevenue = 0

        customerDetailItems.forEach((item, index) => {
            const revenue = item.totalRevenue || 0
            totalRevenue += revenue

            worksheet.addRow([
                index + 1,
                item.customerCode || '',
                item.customerName || '',
                item.totalQuotations || 0,
                item.completedQuotations || 0,
                revenue
            ])
        })

        const totalRow = worksheet.addRow(['Tổng', '', '', '', '', totalRevenue])
        totalRow.font = { bold: true }

        worksheet.getColumn(3).width = 40
        worksheet.getColumn(6).numFmt = '#,##0'

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, 'Danh_sach_khach_hang_chi_tiet.xlsx')
    }

    useImperativeHandle(ref, () => ({
        exportExcel: handleExportCustomerDetailExcel
    }))

    const customerColumns: ColumnDef<CustomerDetailResType>[] = [
        {
            accessorKey: 'index',
            header: 'STT',
            cell: ({ row }) => <div className='text-center'>{row.index + 1}</div>,
            size: 50
        },
        {
            accessorKey: 'customerCode',
            header: 'Mã KH'
        },
        {
            accessorKey: 'customerName',
            header: 'Tên khách hàng'
        },
        {
            accessorKey: 'totalQuotations',
            header: 'Tổng BG',
            cell: ({ getValue }) => <div className='text-center'>{getValue() as number}</div>
        },
        {
            accessorKey: 'completedQuotations',
            header: 'Hoàn thành',
            cell: ({ getValue }) => <div className='text-center'>{getValue() as number}</div>
        },
        {
            accessorKey: 'totalRevenue',
            header: 'Tổng tiền',
            cell: ({ getValue }) => {
                const val = getValue() as number
                return <div className='text-right'>{val ? val.toLocaleString('vi-VN') : 0}</div>
            }
        }
    ]

    return (
        <div className=''>
            <DataTable columns={customerColumns} data={customerDetailItems || []} />
        </div>
    )
})
