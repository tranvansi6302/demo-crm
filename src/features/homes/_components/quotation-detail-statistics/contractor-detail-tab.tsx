import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { forwardRef, useImperativeHandle } from 'react'

import { DataTable } from '~/components/customs/data-table'
import { formatDate } from '~/utils/format'

import { homeApi } from '../../home.api'

export const ContractorDetailTab = forwardRef(function ContractorDetailTab({ start, end }: { start: number; end: number }, ref) {
    const { data: contractorDetailItems } = useQuery({
        queryKey: ['get-report-contractor-detail', start, end],
        queryFn: () => homeApi.getReportContractorDetail(start, end),
        enabled: !!start && !!end
    })

    const handleExportContractorDetailExcel = async () => {
        if (!contractorDetailItems || contractorDetailItems.length === 0) return

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Danh sách chi tiết thầu')

        const headers = [
            'STT',
            'Nhà thầu',
            'Số lượng mẫu',
            'Chỉ tiêu',
            'Tổng tiền thầu',
            'VAT',
            'Tổng tiền KH',
            'Tỷ lệ',
            'Ngày trả KQ',
            'Người phụ trách'
        ]
        const headerRow = worksheet.addRow(headers)
        headerRow.font = { bold: true }

        contractorDetailItems.forEach((item: any, index: number) => {
            worksheet.addRow([
                index + 1,
                item.contractorName || '',
                item.sampleCount || 0,
                item.targetName || '',
                item.contractorAmount || 0,
                item.vatAmount || 0,
                item.customerAmount || 0,
                item.rate ? `${item.rate}%` : '',
                item.returnDate ? formatDate(item.returnDate) : '',
                item.picName || ''
            ])
        })

        worksheet.getColumn(2).width = 30
        worksheet.getColumn(4).width = 20
        worksheet.getColumn(9).width = 15
        worksheet.getColumn(10).width = 20

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, 'Danh_sach_chi_tiet_thau.xlsx')
    }

    useImperativeHandle(ref, () => ({
        exportExcel: handleExportContractorDetailExcel
    }))

    const contractorColumns: ColumnDef<any>[] = [
        {
            accessorKey: 'index',
            header: 'STT',
            cell: ({ row }) => <div className='text-center'>{row.index + 1}</div>,
            size: 50
        },
        {
            accessorKey: 'contractorName',
            header: 'Nhà thầu'
        },
        {
            accessorKey: 'sampleCount',
            header: 'Số lượng mẫu',
            cell: ({ getValue }) => <div className='text-center'>{getValue() as number}</div>
        },
        {
            accessorKey: 'targetName',
            header: 'Chỉ tiêu'
        },
        {
            accessorKey: 'contractorAmount',
            header: 'Tổng tiền thầu (VNĐ)',
            cell: ({ getValue }) => {
                const val = getValue() as number
                return <div className='text-right'>{val ? val.toLocaleString('vi-VN') : 0}</div>
            }
        },
        {
            accessorKey: 'vatAmount',
            header: 'VAT (VNĐ)',
            cell: ({ getValue }) => {
                const val = getValue() as number
                return <div className='text-right'>{val ? val.toLocaleString('vi-VN') : 0}</div>
            }
        },
        {
            accessorKey: 'customerAmount',
            header: 'Tổng tiền KH (VNĐ)',
            cell: ({ getValue }) => {
                const val = getValue() as number
                return <div className='text-right'>{val ? val.toLocaleString('vi-VN') : 0}</div>
            }
        },
        {
            accessorKey: 'rate',
            header: 'Tỷ lệ %',
            cell: ({ getValue }) => <div className='text-center'>{getValue() as number}%</div>
        },
        {
            accessorKey: 'returnDate',
            header: 'Ngày trả KQ',
            cell: ({ getValue }) => <div className='text-center'>{getValue() ? formatDate(getValue() as string) : ''}</div>
        },
        {
            accessorKey: 'picName',
            header: 'Người phụ trách'
        }
    ]

    return (
        <div className=''>
            <DataTable columns={contractorColumns} data={contractorDetailItems || []} />
        </div>
    )
})
