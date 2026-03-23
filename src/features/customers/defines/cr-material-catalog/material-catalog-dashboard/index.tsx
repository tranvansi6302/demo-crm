import { useQuery } from '@tanstack/react-query'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Breadcrumb } from '~/components/bread-crumb'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { Button } from '~/shadcn/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/shadcn/tabs'
import { materialApi } from '../material-catalog.api'
import { ImportSummaryTab } from './import-summary-tab'
import { InvoiceStatisticsTab } from './invoice-statistics-tab'
import { PurchaseDetailTab } from './purchase-detail-tab'
import { FileDown } from 'lucide-react'

export default function MaterialDashboard() {
    const t = useTrans()
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState<number>(currentYear)
    const [selectedYearForPie, setSelectedYearForPie] = useState<number>(currentYear)
    const [selectedMonthForPie, setSelectedMonthForPie] = useState<number | undefined>(undefined)

    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'thong-ke-hoa-don'

    const handleTabChange = (value: string) => {
        setSearchParams(
            (prev) => {
                prev.set('tab', value)
                return prev
            },
            { replace: true }
        )
    }

    // Tạo danh sách năm từ 2025 đến năm hiện tại
    const yearOptions = useMemo(() => {
        const years = []
        for (let year = 2025; year <= currentYear; year++) {
            years.push({ id: year, name: String(year) })
        }
        return years.reverse() // Sắp xếp từ năm mới nhất đến cũ nhất
    }, [currentYear])

    // Fetch data từ API
    const { data: supplierCostData } = useQuery({
        queryKey: ['supplier-cost-by-month', selectedYear],
        queryFn: () => materialApi.getReportSupplierCostByMonth(selectedYear)
    })

    // Fetch data tỷ lệ chi phí theo nhà cung cấp
    const { data: supplierCostSummaryData } = useQuery({
        queryKey: ['supplier-cost-summary', selectedYearForPie, selectedMonthForPie],
        queryFn: () =>
            materialApi.getReportSupplierCostSummary({
                year: selectedYearForPie,
                month: selectedMonthForPie
            })
    })

    // Transform data từ API sang format cho chart - gộp các nhà cung cấp nhỏ nếu quá nhiều
    const supplierChartData = useMemo(() => {
        if (!supplierCostSummaryData || supplierCostSummaryData.length === 0) {
            return []
        }

        // 1. Map & Sort
        let formattedData = supplierCostSummaryData
            .map((item) => ({
                // Ưu tiên tên ngắn, nếu không có dùng tên đầy đủ
                name: item.supplierShortName?.trim() || item.supplierName?.trim() || 'Không xác định',
                value: item.totalAmount || 0,
                percent: item?.percentOfAllSuppliers || 0,
                fullName: item.supplierName?.trim() || 'Không xác định'
            }))
            .sort((a, b) => b.value - a.value)

        // 2. Group if too many (e.g., > 10)
        if (formattedData.length > 10) {
            const topItems = formattedData.slice(0, 9)
            const remaining = formattedData.slice(9)

            const otherValue = remaining.reduce((sum, item) => sum + item?.value, 0)
            const otherPercent = remaining.reduce((sum, item) => sum + item?.percent, 0)

            if (otherValue > 0) {
                topItems.push({
                    name: 'Khác',
                    value: otherValue,
                    percent: otherPercent,
                    fullName: 'Các nhà cung cấp khác'
                })
            }
            formattedData = topItems
        }

        return formattedData
    }, [supplierCostSummaryData])

    // Màu sắc cho PieChart
    const pieColors = useMemo(() => {
        const colors = [
            '#0088FE',
            '#00C49F',
            '#FFBB28',
            '#FF8042',
            '#8884D8',
            '#82CA9D',
            '#FFC658',
            '#FF6B9D',
            '#FF7C7C',
            '#4ECDC4',
            '#45B7D1',
            '#96CEB4',
            '#FFEAA7',
            '#DDA0DD',
            '#98D8C8',
            '#F7DC6F'
        ]
        return colors
    }, [])

    // Transform data từ API sang format cho chart (tổng hợp theo tháng)
    const chartData = useMemo(() => {
        if (!supplierCostData || supplierCostData.length === 0) {
            return [
                { name: 'T1', total: 0 },
                { name: 'T2', total: 0 },
                { name: 'T3', total: 0 },
                { name: 'T4', total: 0 },
                { name: 'T5', total: 0 },
                { name: 'T6', total: 0 },
                { name: 'T7', total: 0 },
                { name: 'T8', total: 0 },
                { name: 'T9', total: 0 },
                { name: 'T10', total: 0 },
                { name: 'T11', total: 0 },
                { name: 'T12', total: 0 }
            ]
        }

        // Tổng hợp chi phí theo từng tháng từ tất cả các supplier
        const monthlyTotals = {
            january: 0,
            february: 0,
            march: 0,
            april: 0,
            may: 0,
            june: 0,
            july: 0,
            august: 0,
            september: 0,
            october: 0,
            november: 0,
            december: 0
        }

        supplierCostData.forEach((item) => {
            monthlyTotals.january += item.january || 0
            monthlyTotals.february += item.february || 0
            monthlyTotals.march += item.march || 0
            monthlyTotals.april += item.april || 0
            monthlyTotals.may += item.may || 0
            monthlyTotals.june += item.june || 0
            monthlyTotals.july += item.july || 0
            monthlyTotals.august += item.august || 0
            monthlyTotals.september += item.september || 0
            monthlyTotals.october += item.october || 0
            monthlyTotals.november += item.november || 0
            monthlyTotals.december += item.december || 0
        })

        return [
            { name: 'T1', total: monthlyTotals.january },
            { name: 'T2', total: monthlyTotals.february },
            { name: 'T3', total: monthlyTotals.march },
            { name: 'T4', total: monthlyTotals.april },
            { name: 'T5', total: monthlyTotals.may },
            { name: 'T6', total: monthlyTotals.june },
            { name: 'T7', total: monthlyTotals.july },
            { name: 'T8', total: monthlyTotals.august },
            { name: 'T9', total: monthlyTotals.september },
            { name: 'T10', total: monthlyTotals.october },
            { name: 'T11', total: monthlyTotals.november },
            { name: 'T12', total: monthlyTotals.december }
        ]
    }, [supplierCostData])

    const handleYearChange = (_key: string, value?: string) => {
        if (value) {
            setSelectedYear(Number(value))
        }
    }

    const handleExportSupplierCost = async () => {
        if (!supplierCostData || supplierCostData.length === 0) {
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet(`Chi phí theo tháng ${selectedYear}`)

        const headers = [
            'STT',
            'NCC',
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
            'THÁNG 12'
        ]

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

        worksheet.getColumn(1).width = 5
        worksheet.getColumn(2).width = 30
        for (let i = 3; i <= 14; i++) {
            worksheet.getColumn(i).width = 15
        }

        supplierCostData.forEach((item, index) => {
            const rowData = [
                index + 1,
                item.supplierName || 'Không xác định',
                item.january || 0,
                item.february || 0,
                item.march || 0,
                item.april || 0,
                item.may || 0,
                item.june || 0,
                item.july || 0,
                item.august || 0,
                item.september || 0,
                item.october || 0,
                item.november || 0,
                item.december || 0
            ]

            const row = worksheet.addRow(rowData)

            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }

                if (colNumber > 2) {
                    const val = cell.value

                    if (val === 0 || val === '0') {
                        cell.value = '-'
                        cell.alignment = { vertical: 'middle', horizontal: 'center' }
                    } else {
                        cell.value = Number(val)
                        cell.numFmt = '#,##0'
                        cell.alignment = { vertical: 'middle', horizontal: 'right' }
                    }
                } else if (colNumber === 1) {
                    cell.alignment = { vertical: 'middle', horizontal: 'center' }
                } else {
                    cell.alignment = { vertical: 'middle', horizontal: 'left' }
                }
            })
        })

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `Chi_phi_nhap_hang_nam_${selectedYear}.xlsx`)
    }

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className='ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full'>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-8 bg-[#f9f9f9] dark:bg-[#1E1E1E] overflow-y-auto'>
                <div className='max-w-[1600px] mx-auto'>
                    <Breadcrumb paths={[t('Quản lý vật liệu'), t('Thống kê')]} />

                    {/* Combined Charts Section */}
                    <div className='mt-4 '>
                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                            {/* Bar Chart - Monthly Costs */}
                            <div className='p-4  bg-white rounded'>
                                <div className='flex items-center justify-between mb-2'>
                                    <h2 className='text-sm uppercase font-bold text-gray-600'>
                                        Thống kê chi phí nhập hàng theo tháng
                                    </h2>
                                    <div className='flex items-center gap-2'>
                                        <CusSelectDropdown
                                            paramKey='year'
                                            options={yearOptions}
                                            selectedValue={String(selectedYear)}
                                            defaultLabel='Chọn năm'
                                            allLabel='Tất cả'
                                            onChange={handleYearChange}
                                            className='min-w-[120px]'
                                        />
                                        <Button
                                            variant='outline'
                                            size='icon'
                                            className='h-8 rounded!  text-green-600 border-green-600 hover:bg-green-50'
                                            onClick={handleExportSupplierCost}
                                            title='Xuất Excel'
                                        >
                                            <FileDown size={18} />
                                        </Button>
                                    </div>
                                </div>
                                <div className='h-[280px] w-full'>
                                    <ResponsiveContainer width='100%' height='100%'>
                                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                            <defs>
                                                <linearGradient id='colorTotal' x1='0' y1='0' x2='0' y2='1'>
                                                    <stop offset='0%' stopColor='#3b82f6' stopOpacity={0.9} />
                                                    <stop offset='100%' stopColor='#8b5cf6' stopOpacity={0.7} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray='3 3' stroke='#e5e7eb' opacity={0.3} />
                                            <XAxis
                                                dataKey='name'
                                                tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }}
                                                axisLine={{ stroke: '#d1d5db' }}
                                            />
                                            <YAxis
                                                tick={{ fill: '#6b7280', fontSize: 12 }}
                                                axisLine={{ stroke: '#d1d5db' }}
                                                tickFormatter={(value) => {
                                                    return new Intl.NumberFormat('vi-VN', {
                                                        notation: 'standard',
                                                        maximumFractionDigits: 0
                                                    }).format(value)
                                                }}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                                    border: '1px solid #e5e7eb',
                                                    borderRadius: '8px',
                                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                                    padding: '12px'
                                                }}
                                                formatter={(value) =>
                                                    new Intl.NumberFormat('vi-VN', {
                                                        style: 'currency',
                                                        currency: 'VND'
                                                    }).format(Number(value))
                                                }
                                                labelStyle={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '4px' }}
                                            />
                                            <Bar
                                                dataKey='total'
                                                fill='url(#colorTotal)'
                                                name='Tổng tiền'
                                                barSize={45}
                                                radius={[8, 8, 0, 0]}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Donut Chart + Legend - Supplier Costs */}
                            <div className='p-4 bg-white rounded h-full flex flex-col'>
                                <div className='flex items-center justify-between mb-2'>
                                    <h2 className='text-sm uppercase font-bold text-gray-600 mb-2'>
                                        Tỷ lệ chi phí theo nhà cung cấp
                                    </h2>
                                    <div className='flex items-center gap-2'>
                                        <CusSelectDropdown
                                            paramKey='month'
                                            options={[
                                                { id: 1, name: 'Tháng 1' },
                                                { id: 2, name: 'Tháng 2' },
                                                { id: 3, name: 'Tháng 3' },
                                                { id: 4, name: 'Tháng 4' },
                                                { id: 5, name: 'Tháng 5' },
                                                { id: 6, name: 'Tháng 6' },
                                                { id: 7, name: 'Tháng 7' },
                                                { id: 8, name: 'Tháng 8' },
                                                { id: 9, name: 'Tháng 9' },
                                                { id: 10, name: 'Tháng 10' },
                                                { id: 11, name: 'Tháng 11' },
                                                { id: 12, name: 'Tháng 12' }
                                            ]}
                                            allLabel='Tất cả tháng'
                                            keyAll={true}
                                            defaultLabel='Chọn tháng'
                                            selectedValue={selectedMonthForPie}
                                            onChange={(_key, value) => {
                                                setSelectedMonthForPie(value ? Number(value) : undefined)
                                            }}
                                            className='min-w-[100px]'
                                        />
                                        <CusSelectDropdown
                                            paramKey='year'
                                            options={yearOptions}
                                            selectedValue={String(selectedYearForPie)}
                                            defaultLabel='Chọn năm'
                                            onChange={(_key, value) => {
                                                if (value) setSelectedYearForPie(Number(value))
                                            }}
                                            className='min-w-[90px]'
                                        />
                                    </div>
                                </div>
                                {supplierChartData.length > 0 ? (
                                    <div className='flex flex-col md:flex-row items-center gap-4 h-full'>
                                        {/* Chart Circle */}
                                        <div className='h-[280px] flex-1 w-full relative'>
                                            <ResponsiveContainer width='100%' height='100%'>
                                                <PieChart>
                                                    <Pie
                                                        data={supplierChartData}
                                                        cx='50%'
                                                        cy='50%'
                                                        innerRadius={60}
                                                        outerRadius={80}
                                                        paddingAngle={5}
                                                        dataKey='value'
                                                        stroke='none'
                                                    >
                                                        {supplierChartData.map((_, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={pieColors[index % pieColors.length]}
                                                            />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        cursor={{ fill: 'transparent' }}
                                                        contentStyle={{
                                                            backgroundColor: 'rgba(20, 20, 25, 0.95)',
                                                            border: 'none',
                                                            borderRadius: '8px',
                                                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                                                            padding: '10px'
                                                        }}
                                                        itemStyle={{ color: '#fff' }}
                                                        formatter={(value: number, _name: any, props: any) => {
                                                            const item = props.payload
                                                            return [
                                                                <div key='tooltip' className='min-w-[140px]'>
                                                                    <div className='text-[11px] font-semibold text-gray-200 mb-1.5 border-b border-gray-600 pb-1.5 uppercase tracking-wide opacity-90'>
                                                                        {item.fullName || item.name}
                                                                    </div>
                                                                    <div className='flex justify-between items-center text-xs py-0.5 mb-1'>
                                                                        <span className='text-gray-400 mr-2'>Số tiền:</span>
                                                                        <span className='font-bold text-white'>
                                                                            {new Intl.NumberFormat('vi-VN', {
                                                                                style: 'currency',
                                                                                currency: 'VND'
                                                                            }).format(value)}
                                                                        </span>
                                                                    </div>
                                                                    <div className='flex justify-between items-center text-xs py-0.5'>
                                                                        <span className='text-gray-400 mr-2'>Tỷ lệ:</span>
                                                                        <span className='font-bold text-[#FFD700]'>
                                                                            {item.percent ? item.percent.toFixed(2) : 0}%
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ]
                                                        }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
                                                <div className='text-center'>
                                                    <span className='text-xs text-gray-400 font-medium block'>Tổng</span>
                                                    <span className='text-sm font-bold text-gray-700'>100%</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Legend List */}
                                        <div className='w-full md:w-[45%] h-[280px] overflow-y-auto pr-2 custom-scrollbar mt-3'>
                                            <div className='space-y-3'>
                                                {supplierChartData.map((item, index) => (
                                                    <div key={index} className='flex items-start justify-between group'>
                                                        <div className='flex items-start gap-2 max-w-[70%]'>
                                                            <div
                                                                className='w-3 h-3 rounded-full mt-1 shrink-0'
                                                                style={{
                                                                    backgroundColor: pieColors[index % pieColors.length]
                                                                }}
                                                            />
                                                            <div>
                                                                <div
                                                                    className='text-xs font-semibold text-gray-700 leading-tight group-hover:text-blue-600 transition-colors'
                                                                    title={item.fullName}
                                                                >
                                                                    {item.name}
                                                                </div>
                                                                <div className='text-[10px] text-gray-500 mt-0.5'>
                                                                    {new Intl.NumberFormat('vi-VN', {
                                                                        style: 'currency',
                                                                        currency: 'VND'
                                                                    }).format(item.value)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className='text-xs font-bold text-gray-600 bg-gray-50 px-1.5 py-0.5 rounded'>
                                                            {item.percent ? item.percent.toFixed(1) : 0}%
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className='h-[280px] w-full flex items-center justify-center text-gray-400'>
                                        Không có dữ liệu
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tabs Section */}
                    <div className='mt-4 bg-white rounded p-3'>
                        <Tabs value={activeTab} onValueChange={handleTabChange} className='space-y-3'>
                            <div className='sticky top-0 z-10 bg-white mb-0'>
                                <TabsList className='w-fit flex items-center justify-start gap-4 border-b border-gray-200 bg-transparent p-0 rounded-none h-auto'>
                                    <TabsTrigger
                                        value='thong-ke-hoa-don'
                                        className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                                    >
                                        Thống kê theo hóa đơn
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value='chi-tiet-hoa-don'
                                        className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                                    >
                                        Chi tiết hóa đơn nhập hàng
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value='thong-ke-nhap'
                                        className='relative h-9 rounded-none border-0 border-b-2 border-transparent bg-transparent px-2 pb-3 pt-2 font-medium text-gray-500 shadow-none transition-none data-[state=active]:border-b-green-600 data-[state=active]:text-green-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-green-600'
                                    >
                                        Thống kê nhập
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            <div className='mt-2'>
                                <TabsContent
                                    value='thong-ke-hoa-don'
                                    className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                                >
                                    <InvoiceStatisticsTab />
                                </TabsContent>

                                <TabsContent
                                    value='chi-tiet-hoa-don'
                                    className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                                >
                                    <PurchaseDetailTab />
                                </TabsContent>

                                <TabsContent
                                    value='thong-ke-nhap'
                                    className='m-0 focus-visible:outline-none animate-in fade-in-50 duration-500'
                                >
                                    <ImportSummaryTab />
                                </TabsContent>
                            </div>
                        </Tabs>
                    </div>
                </div>
            </Main>
        </div>
    )
}
