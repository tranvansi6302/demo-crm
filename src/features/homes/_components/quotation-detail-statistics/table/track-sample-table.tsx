import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table'
import type { GetTrackSampleReceiptResType } from '~/features/process-statistic/process-statistic.type'
import { TableBody, TableCell, TableRow } from '~/shadcn/table'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { forwardRef, useImperativeHandle, useMemo } from 'react'
import { processStatisticApi } from '~/features/process-statistic/process-statistic.api'
import { useQuery } from '@tanstack/react-query'

const yesNo = (val?: number | null) => (val ? val : '')

const join = (arr?: string[] | null): string => (Array.isArray(arr) ? arr.join(', ') : '')

const BG = {
    base: 'bg-[rgb(226,239,218)]',
    sampleType: 'bg-[#DDEBF7]',
    group: 'bg-[rgb(255,242,204)]',
    note: 'bg-[rgb(237,237,237)]'
}

export const columns: ColumnDef<GetTrackSampleReceiptResType>[] = [
    // ===== INFO =====
    { accessorKey: 'no', meta: { bg: BG.base } },
    { accessorKey: 'sampleReceivedDate', meta: { bg: BG.base } },
    { accessorKey: 'resultReturnDate', meta: { bg: BG.base } },
    { accessorKey: 'customerCode', meta: { bg: BG.base } },
    { accessorKey: 'sampleCode', meta: { bg: BG.base } },
    { accessorKey: 'resultDocumentNo', meta: { bg: BG.base } },
    { accessorKey: 'customerName', meta: { bg: BG.base } },
    { accessorKey: 'senderName', meta: { bg: BG.base } },
    { accessorKey: 'sampleName', meta: { bg: BG.base } },

    // ===== SAMPLE TYPE =====
    {
        id: 'cosmetic',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.cosmetic)
    },
    {
        id: 'food',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.food)
    },
    {
        id: 'cleanWater',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.cleanWater)
    },
    {
        id: 'drinkingWater',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.drinkingWater)
    },
    {
        id: 'ice',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.ice)
    },
    {
        id: 'packaging',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.packaging)
    },
    {
        id: 'animalFeed',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.animalFeed)
    },
    {
        id: 'detergent',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.detergent)
    },
    {
        id: 'wasteWater',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.wasteWater)
    },
    {
        id: 'surfaceWater',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.surfaceWater)
    },
    {
        id: 'groundWater',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.groundWater)
    },
    {
        id: 'ambientAir',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.ambientAir)
    },
    {
        id: 'emissionGas',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.emissionGas)
    },
    {
        id: 'soil',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.soil)
    },
    {
        id: 'waste',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.waste)
    },
    {
        id: 'sludge',
        meta: { bg: BG.sampleType },
        cell: ({ row }) => yesNo(row.original.sludge)
    },

    // ===== HÓA LÝ =====
    {
        id: 'physChemNames',
        meta: { bg: BG.group },
        cell: ({ row }) => join(row.original.physChemCriteriaNames)
    },
    { accessorKey: 'physChemTotalCount', meta: { bg: BG.group } },
    { accessorKey: 'physChemMetalCount', meta: { bg: BG.group } },

    // ===== VI SINH =====
    {
        id: 'microNames',
        meta: { bg: BG.group },
        cell: ({ row }) => join(row.original.microCriteriaNames)
    },
    { accessorKey: 'microCount', meta: { bg: BG.group } },

    // ===== SẮC KÝ =====
    {
        id: 'chromNames',
        meta: { bg: BG.group },
        cell: ({ row }) => join(row.original.chromatographyCriteriaNames)
    },
    { accessorKey: 'chromatographyTotalCount', meta: { bg: BG.group } },
    { accessorKey: 'chromatographyHplcCount', meta: { bg: BG.group } },
    { accessorKey: 'chromatographyGcFidCount', meta: { bg: BG.group } },
    { accessorKey: 'chromatographyGcMsCount', meta: { bg: BG.group } },

    // ===== THẦU PHỤ =====
    {
        id: 'subNames',
        meta: { bg: BG.group },
        cell: ({ row }) => join(row.original.subcontractCriteriaNames)
    },
    { accessorKey: 'subcontractCount', meta: { bg: BG.group } },
    { accessorKey: 'subcontractorName', meta: { bg: BG.group } },

    // ===== QTHT =====
    { accessorKey: 'qthtCount', meta: { bg: BG.group } },
    { accessorKey: 'qthtVibration', meta: { bg: BG.group } },

    // ===== TỔNG =====
    { accessorKey: 'totalCriteria', meta: { bg: BG.group } },
    { accessorKey: 'totalCriteriaTkm', meta: { bg: BG.group } },

    // ===== NOTE =====
    { accessorKey: 'purpose', meta: { bg: BG.note } },
    { accessorKey: 'note', meta: { bg: BG.note } }
]

function setFill(cell: ExcelJS.Cell, color: string) {
    cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: color }
    }
}

function setBorder(cell: ExcelJS.Cell) {
    cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
    }
}

function styleCell(cell: ExcelJS.Cell) {
    setBorder(cell)
    cell.alignment = {
        vertical: 'middle',
        horizontal: 'center',
        wrapText: true
    }
}

async function exportTrackSampleExcel(data: GetTrackSampleReceiptResType[], start: number) {
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Report')
    const totalCols = 44

    const dateObj = new Date(start * 1000)
    const month = dateObj.getMonth() + 1
    const year = dateObj.getFullYear()
    const timeStr = `${month < 10 ? '0' + month : month}/${year}`

    // 1. TIÊU ĐỀ CHÍNH
    const titleRowNum = 1
    ws.mergeCells(titleRowNum, 1, titleRowNum, totalCols)
    const tableTitle = ws.getCell(titleRowNum, 1)
    tableTitle.value = `BẢNG THEO DÕI NHẬN MẪU THÁNG ${timeStr}`
    tableTitle.font = { bold: true, size: 16 }
    tableTitle.alignment = { horizontal: 'center', vertical: 'middle' }
    ws.getRow(titleRowNum).height = 35

    // 2. MÀU SẮC NHÓM CỘT
    const columnColors: { [key: number]: string } = {}
    for (let c = 1; c <= totalCols; c++) {
        if (c <= 9) columnColors[c] = 'FFE2EFDA'
        else if (c <= 25) columnColors[c] = 'FFDDEBF7'
        else if (c <= 42) columnColors[c] = 'FFFFF2CC'
        else columnColors[c] = 'FFEDEDED'
    }

    // 3. HEADER (3 DÒNG)
    const headerStart = 2
    const h1 = [
        'TT',
        'NGÀY NHẬN MẪU',
        'NGÀY TRẢ KẾT QUẢ',
        'MÃ SỐ KHÁCH HÀNG',
        'MÃ SỐ MẪU',
        'SỐ CÔNG VĂN KẾT QUẢ',
        'TÊN KHÁCH HÀNG',
        'NGƯỜI GỬI',
        'TÊN MẪU',
        'MỸ PHẨM',
        'THỰC PHẨM',
        'NƯỚC SẠCH',
        'NƯỚC UỐNG',
        'NƯỚC ĐÁ',
        'BAO BÌ',
        'TA CHĂN NUÔI',
        'CHẤT TẨY',
        'NƯỚC THẢI',
        'NƯỚC MẶT',
        'NƯỚC NGẦM',
        'KKXQ',
        'KHÍ THẢI',
        'ĐẤT',
        'CHẤT THẢI',
        'BÙN THẢI',
        'HÓA LÝ',
        '',
        '',
        'VI SINH',
        '',
        'SẮC KÝ',
        '',
        '',
        '',
        '',
        'CHỈ TIÊU THẦU PHỤ',
        '',
        'TÊN THẦU PHỤ',
        'QTHT',
        '',
        'TỔNG',
        '',
        'MỤC ĐÍCH',
        'GHI CHÚ'
    ]
    ws.getRow(headerStart).values = h1
    const r2 = Array(totalCols).fill('')
    r2[25] = 'TÊN CHỈ TIÊU'
    r2[26] = 'SỐ LƯỢNG'
    r2[28] = 'TÊN CHỈ TIÊU'
    r2[29] = 'SỐ LƯỢNG'
    r2[30] = 'TÊN CHỈ TIÊU'
    r2[31] = 'SỐ LƯỢNG'
    r2[35] = 'TÊN CHỈ TIÊU'
    r2[36] = 'SỐ LƯỢNG'
    r2[38] = 'SỐ LƯỢNG'
    r2[39] = 'ĐỘ RUNG'
    r2[40] = 'TỔNG'
    r2[41] = 'TKM'
    ws.getRow(headerStart + 1).values = r2
    const r3 = Array(totalCols).fill('')
    r3[26] = 'TỔNG'
    r3[27] = 'KIM LOẠI'
    r3[31] = 'TỔNG'
    r3[32] = 'HPLC'
    r3[33] = 'GC-FID'
    r3[34] = 'GC-MS'
    ws.getRow(headerStart + 2).values = r3

    for (let r = headerStart; r <= headerStart + 2; r++) {
        for (let c = 1; c <= totalCols; c++) {
            const cell = ws.getCell(r, c)
            styleCell(cell)
            cell.font = { bold: true, size: 9 }
            setFill(cell, columnColors[c])
        }
    }
    // Logic Merging Header
    for (let i = 1; i <= 9; i++) ws.mergeCells(headerStart, i, headerStart + 2, i)
    for (let i = 10; i <= 25; i++) ws.mergeCells(headerStart, i, headerStart + 2, i)
    ws.mergeCells(headerStart, 26, headerStart, 28)
    ws.mergeCells(headerStart + 1, 26, headerStart + 2, 26)
    ws.mergeCells(headerStart + 1, 27, headerStart + 1, 28)
    ws.mergeCells(headerStart, 29, headerStart, 30)
    ws.mergeCells(headerStart + 1, 29, headerStart + 2, 29)
    ws.mergeCells(headerStart + 1, 30, headerStart + 2, 30)
    ws.mergeCells(headerStart, 31, headerStart, 35)
    ws.mergeCells(headerStart + 1, 31, headerStart + 2, 31)
    ws.mergeCells(headerStart + 1, 32, headerStart + 1, 35)
    ws.mergeCells(headerStart, 36, headerStart, 37)
    ws.mergeCells(headerStart + 1, 36, headerStart + 2, 36)
    ws.mergeCells(headerStart + 1, 37, headerStart + 2, 37)
    ws.mergeCells(headerStart, 38, headerStart + 2, 38)
    ws.mergeCells(headerStart, 39, headerStart, 40)
    ws.mergeCells(headerStart + 1, 39, headerStart + 2, 39)
    ws.mergeCells(headerStart + 1, 40, headerStart + 2, 40)
    ws.mergeCells(headerStart, 41, headerStart, 42)
    ws.mergeCells(headerStart + 1, 41, headerStart + 2, 41)
    ws.mergeCells(headerStart + 1, 42, headerStart + 2, 42)
    ws.mergeCells(headerStart, 43, headerStart + 2, 43)
    ws.mergeCells(headerStart, 44, headerStart + 2, 44)

    // 4. ĐỔ DỮ LIỆU & TÍNH TOÁN TỔNG
    const totals = Array(totalCols + 1).fill(0)
    const types = [
        'cosmetic',
        'food',
        'cleanWater',
        'drinkingWater',
        'ice',
        'packaging',
        'animalFeed',
        'detergent',
        'wasteWater',
        'surfaceWater',
        'groundWater',
        'ambientAir',
        'emissionGas',
        'soil',
        'waste',
        'sludge'
    ]

    data.forEach((item, i) => {
        const rowData: any[] = []
        rowData[1] = i + 1
        rowData[2] = item.sampleReceivedDate
        rowData[3] = item.resultReturnDate
        rowData[4] = item.customerCode
        rowData[5] = item.sampleCode
        rowData[6] = item.resultDocumentNo
        rowData[7] = item.customerName
        rowData[8] = item.senderName
        rowData[9] = item.sampleName

        types.forEach((t, idx) => {
            const colIdx = 10 + idx
            rowData[colIdx] = item[t] || ''
            if (item[t]) totals[colIdx] += 1
        })

        rowData[26] = join(item.physChemCriteriaNames)
        rowData[27] = item.physChemTotalCount
        rowData[28] = item.physChemMetalCount
        rowData[29] = join(item.microCriteriaNames)
        rowData[30] = item.microCount
        rowData[31] = join(item.chromatographyCriteriaNames)
        rowData[32] = item.chromatographyTotalCount
        rowData[33] = item.chromatographyHplcCount
        rowData[34] = item.chromatographyGcFidCount
        rowData[35] = item.chromatographyGcMsCount
        rowData[36] = join(item.subcontractCriteriaNames)
        rowData[37] = item.subcontractCount
        rowData[38] = item.subcontractorName
        rowData[39] = item.qthtCount
        rowData[40] = item.qthtVibration
        rowData[41] = item.totalCriteria
        rowData[42] = item.totalCriteriaTkm
        rowData[43] = item.purpose
        rowData[44] = item.note

        const numericCols = [27, 28, 30, 32, 33, 34, 35, 37, 39, 40, 41, 42]
        numericCols.forEach((c) => {
            totals[c] += Number(rowData[c]) || 0
        })

        const row = ws.addRow(rowData)
        for (let c = 1; c <= totalCols; c++) {
            const cell = row.getCell(c)
            styleCell(cell)
            if (columnColors[c]) setFill(cell, columnColors[c])
            // Nếu là cột số lượng và bằng 0 thì ẩn đi (trừ cột TT)
            if (c > 9 && cell.value === 0) cell.value = null
        }
    })

    // 5. HÀNG TỔNG CỘNG (CHỈ HIỆN SỐ > 0)
    const totalRow = ws.addRow([])
    const totalRowNum = totalRow.number
    ws.mergeCells(totalRowNum, 1, totalRowNum, 9)
    const labelCell = totalRow.getCell(1)
    labelCell.value = 'TỔNG CỘNG'
    labelCell.font = { bold: true }

    for (let c = 1; c <= totalCols; c++) {
        const cell = totalRow.getCell(c)
        styleCell(cell) // Đảm bảo luôn có border đầy đủ bao gồm cả BOTTOM
        if (columnColors[c]) setFill(cell, columnColors[c])

        if (c >= 10 && c <= 42) {
            if (![26, 29, 31, 36, 38].includes(c)) {
                const val = totals[c]
                // CHỈ HIỆN NẾU > 0
                cell.value = val > 0 ? val : null
                cell.font = { bold: true }
            }
        }
    }

    // 6. CẤU HÌNH CỘT & FREEZE
    ws.columns = Array(totalCols)
        .fill(0)
        .map((_, i) => {
            const c = i + 1
            if (c === 1) return { width: 4 }
            if (c >= 10 && c <= 25) return { width: 6 }
            if ([7, 9, 26, 29, 31, 36, 38, 43].includes(c)) return { width: 22 }
            return { width: 11 }
        })
    ws.views = [{ state: 'frozen', ySplit: headerStart + 2 }]

    const buffer = await wb.xlsx.writeBuffer()
    saveAs(new Blob([buffer]), `bang-theo-doi-nhan-mau-${timeStr.replace('/', '-')}.xlsx`)
}

export const TrackSampleTable = forwardRef(function ContractorDetailTab({ start, end }: { start: number; end: number }, ref) {
    const { data } = useQuery({
        queryKey: ['Get-Track-Sample-Receipt', start, end],
        queryFn: () =>
            processStatisticApi.GetTrackSampleReceipt({
                from: start,
                to: end
            })
    })

    const tableData = useMemo(() => data ?? [], [data])

    const table = useReactTable({
        data: tableData ?? [],
        columns,
        getCoreRowModel: getCoreRowModel()
    })

    useImperativeHandle(ref, () => ({
        exportExcel: () => exportTrackSampleExcel(data ?? [], start)
    }))

    const footerTotals = useMemo(() => {
        const totals = {
            // Sample Types (đếm số lượng mẫu có đánh dấu)
            cosmetic: 0,
            food: 0,
            cleanWater: 0,
            drinkingWater: 0,
            ice: 0,
            packaging: 0,
            animalFeed: 0,
            detergent: 0,
            wasteWater: 0,
            surfaceWater: 0,
            groundWater: 0,
            ambientAir: 0,
            emissionGas: 0,
            soil: 0,
            waste: 0,
            sludge: 0,
            // Counts (Cộng dồn số lượng)
            physChemTotalCount: 0,
            physChemMetalCount: 0,
            microCount: 0,
            chromatographyTotalCount: 0,
            chromatographyHplcCount: 0,
            chromatographyGcFidCount: 0,
            chromatographyGcMsCount: 0,
            subcontractCount: 0,
            qthtCount: 0,
            qthtVibration: 0,
            totalCriteria: 0,
            totalCriteriaTkm: 0
        }

        tableData.forEach((item) => {
            // Đếm các cột check (yes/no)
            Object.keys(totals).forEach((key) => {
                if (typeof item[key] === 'number') {
                    totals[key] += item[key] || 0
                } else if (item[key] === true || item[key] === 'x' || item[key] === 'v') {
                    // Nếu là dạng check-box/string đánh dấu
                    totals[key] += 1
                }
            })
        })
        return totals
    }, [tableData])

    return (
        <div className='w-full overflow-x-auto bg-gray-50'>
            <table className='min-w-full border text-[10px] text-center bg-white'>
                <thead className='bg-gray-100 uppercase'>
                    {/* Header 1 */}
                    <tr>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)]  py-2'>
                            TT
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Ngày nhận mẫu
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Ngày trả kết quả
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Mã số khách hàng
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Mã số mẫu
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Số công văn kết quả
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Tên khách hàng
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Người gửi
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 bg-[rgb(226,239,218)] py-2'>
                            Tên mẫu
                        </th>

                        {/* ✅ Phân loại mẫu đưa lên đây */}
                        {[
                            'Mỹ phẩm',
                            'Thực phẩm',
                            'Nước sạch',
                            'Nước uống',
                            'Nước đá',
                            'Bao bì',
                            'Thức ăn chăn nuôi',
                            'Chất tẩy rửa',
                            'Nước thải',
                            'Nước mặt',
                            'Nước ngầm',
                            'KKXQ',
                            'Khí thải',
                            'Đất',
                            'Chất thải',
                            'Bùn thải'
                        ].map((item) => (
                            <th key={item} rowSpan={3} className='border border-gray-950 px-1 bg-[#DDEBF7] py-2'>
                                {item}
                            </th>
                        ))}

                        {/* Hóa Lý */}
                        <th colSpan={3} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Hóa Lý
                        </th>

                        {/* Vi Sinh */}
                        <th colSpan={2} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Vi Sinh
                        </th>

                        {/* Sắc Ký */}
                        <th colSpan={5} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Sắc Ký
                        </th>

                        {/* Thầu phụ */}
                        <th colSpan={2} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Chỉ tiêu thầu phụ
                        </th>

                        <th rowSpan={3} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Tên thầu phụ
                        </th>

                        {/* QTHT */}
                        <th colSpan={2} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            QTHT
                        </th>

                        {/* Tổng */}
                        <th colSpan={2} className='border border-gray-950 px-1 py-2 bg-[rgb(255,242,204)]'>
                            Tổng chỉ tiêu
                        </th>

                        <th rowSpan={3} className='border border-gray-950 px-1 py-2 bg-[rgb(237,237,237)]'>
                            Mục đích
                        </th>
                        <th rowSpan={3} className='border border-gray-950 px-1 py-2 bg-[rgb(237,237,237)]'>
                            Ghi chú
                        </th>
                    </tr>

                    {/* Header 2 */}
                    <tr>
                        {/* Hóa Lý */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Tên chỉ tiêu</span>
                        </th>
                        <th colSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Số lượng</span>
                        </th>

                        {/* Vi Sinh */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Tên chỉ tiêu</span>
                        </th>
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className=''>Số lượng</span>
                        </th>

                        {/* Sắc Ký */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Tên chỉ tiêu</span>
                        </th>
                        <th colSpan={4} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Số lượng</span>
                        </th>

                        {/* Thầu phụ */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Tên chỉ tiêu</span>
                        </th>
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className=''>Số lượng</span>
                        </th>

                        {/* QTHT */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className=''>Số lượng</span>
                        </th>
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className=''>Độ rung</span>
                        </th>

                        {/* Tổng */}
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            Tổng
                        </th>
                        <th rowSpan={2} className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            TKM
                        </th>
                    </tr>

                    {/* Header 3 */}
                    <tr>
                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>Tổng</th>
                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>Kim loại</span>
                        </th>

                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>Tổng</th>
                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>HPLC</th>
                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>GC-FID</span>
                        </th>
                        <th className='border border-gray-950 px-1 bg-[rgb(255,242,204)]'>
                            <span className='whitespace-nowrap'>GC-MS</span>
                        </th>
                    </tr>
                </thead>

                <TableBody>
                    {table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                            {row.getVisibleCells().map((cell) => (
                                <TableCell
                                    key={cell.id}
                                    className={`border border-gray-950 px-1 py-1 ${cell.column.columnDef.meta?.bg}`}
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>

                <tfoot>
                    <tr className='bg-gray-100 font-bold h-8'>
                        <td colSpan={9} className='border border-gray-950 px-2'>
                            TỔNG CỘNG
                        </td>

                        {/* Phân loại mẫu (16 cột) */}
                        <td className='border border-gray-950'>{footerTotals.cosmetic || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.food || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.cleanWater || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.drinkingWater || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.ice || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.packaging || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.animalFeed || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.detergent || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.wasteWater || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.surfaceWater || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.groundWater || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.ambientAir || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.emissionGas || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.soil || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.waste || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.sludge || ''}</td>

                        {/* Hóa lý (Tên - Tổng - Kim loại) */}
                        <td className='border border-gray-950 '></td>
                        <td className='border border-gray-950'>{footerTotals.physChemTotalCount || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.physChemMetalCount || ''}</td>

                        {/* Vi sinh */}
                        <td className='border border-gray-950 '></td>
                        <td className='border border-gray-950'>{footerTotals.microCount || ''}</td>

                        {/* Sắc ký */}
                        <td className='border border-gray-950 '></td>
                        <td className='border border-gray-950'>{footerTotals.chromatographyTotalCount || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.chromatographyHplcCount || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.chromatographyGcFidCount || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.chromatographyGcMsCount || ''}</td>

                        {/* Thầu phụ */}
                        <td className='border border-gray-950 '></td>
                        <td className='border border-gray-950'>{footerTotals.subcontractCount || ''}</td>
                        <td className='border border-gray-950 '></td>

                        {/* QTHT */}
                        <td className='border border-gray-950'>{footerTotals.qthtCount || ''}</td>
                        <td className='border border-gray-950'>{footerTotals.qthtVibration || ''}</td>

                        {/* Tổng cuối */}
                        <td className='border border-gray-950 text-red-600'>{footerTotals.totalCriteria || ''}</td>
                        <td className='border border-gray-950 text-red-600'>{footerTotals.totalCriteriaTkm || ''}</td>

                        <td className='border border-gray-950 '></td>
                        <td className='border border-gray-950 '></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    )
})
