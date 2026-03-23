import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { LayoutDashboard, Clock, CalendarIcon, BarChart3, Loader2, ClipboardCheck, BadgePercent } from 'lucide-react'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { Main } from '~/layouts/main'
import { Breadcrumb } from '~/components/bread-crumb'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/shadcn/card'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { welcomeApi } from './welcome.api'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { endOfDay, startOfDay } from 'date-fns'
import type { StatusReportItem } from './welcome.type'
import { formatCurrency } from '~/utils/format'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/shadcn/select'

const STATUS_CONFIG: Record<number, { label: string; color: string }> = {
    // Nhóm Báo giá (Blues)
    0: { label: 'Tạo báo giá', color: '#3b82f6' },
    1: { label: 'Chờ duyệt báo giá', color: '#60a5fa' },
    2: { label: 'Đã xóa', color: '#f43f5e' }, // Màu đỏ nổi bật
    3: { label: 'Đã duyệt báo giá', color: '#2563eb' },

    // Nhóm Phiếu nhập (Purples)
    4: { label: 'Tạo phiếu nhập', color: '#a855f7' },
    5: { label: 'Chờ duyệt phiếu nhập', color: '#c084fc' },
    6: { label: 'Đã duyệt phiếu nhập', color: '#9333ea' },

    // Nhóm Phiếu chuyển (Ambers/Oranges)
    7: { label: 'Tạo phiếu chuyển', color: '#f59e0b' },
    8: { label: 'Chờ duyệt phiếu chuyển', color: '#fbbf24' },
    9: { label: 'Đã duyệt phiếu chuyển', color: '#d97706' },

    // Nhóm Kết quả (Greens)
    10: { label: 'Tạo kết quả', color: '#10b981' },
    11: { label: 'Chờ duyệt kết quả', color: '#34d399' },
    12: { label: 'Đã duyệt kết quả', color: '#059669' }
}

const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i)
const months = [
    'Tháng 1',
    'Tháng 2',
    'Tháng 3',
    'Tháng 4',
    'Tháng 5',
    'Tháng 6',
    'Tháng 7',
    'Tháng 8',
    'Tháng 9',
    'Tháng 10',
    'Tháng 11',
    'Tháng 12'
]

const WelcomeDashboard = () => {
    const [filterType, setFilterType] = useState<'DAY' | 'MONTH' | 'YEAR' | 'QUARTER'>('YEAR')
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())
    const [selectedQuarter, setSelectedQuarter] = useState<string>('')
    const [dateRange, setDateRange] = useState<{ from: Date; to: Date | undefined }>({
        from: new Date(),
        to: new Date()
    })

    const daysInMonth = Array.from(
        { length: new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate() },
        (_, i) => i + 1
    )

    const handleDateChange = (type: 'YEAR' | 'MONTH' | 'DAY' | 'QUARTER', value: string) => {
        setFilterType(type)

        if (type === 'QUARTER') {
            setSelectedQuarter(value)
            const range = getQuarterRange(parseInt(value), selectedDate.getFullYear())
            setDateRange(range)
        } else {
            setSelectedQuarter('') // Reset trạng thái Quý khi chọn các cái khác
            const newDate = new Date(selectedDate)
            if (type === 'YEAR') newDate.setFullYear(parseInt(value))
            if (type === 'MONTH') newDate.setMonth(parseInt(value) - 1)
            if (type === 'DAY') newDate.setDate(parseInt(value))
            setSelectedDate(newDate)
        }
    }

    const getQuarterRange = (quarter: number, year: number) => {
        const startMonth = (quarter - 1) * 3
        const from = new Date(year, startMonth, 1)
        const to = new Date(year, startMonth + 3, 0, 23, 59, 59)
        return { from, to }
    }

    const { data } = useQuery({
        queryKey: ['quotationReport', filterType, dateRange, selectedDate],
        queryFn: async () => {
            const d = selectedDate
            switch (filterType) {
                case 'DAY':
                    return welcomeApi.getByDay(d.getDate())
                case 'MONTH':
                    return welcomeApi.getByMonth(d.getMonth() + 1, d.getFullYear())
                case 'YEAR':
                    return welcomeApi.getByYear(d.getFullYear())
                case 'QUARTER':
                    if (dateRange?.from && dateRange?.to) {
                        const start = Math.floor(dateRange.from.getTime() / 1000)
                        const end = Math.floor(dateRange.to.getTime() / 1000)
                        return welcomeApi.getByRange(start, end)
                    }
                    return []
                default:
                    return []
            }
        },
        enabled: filterType !== 'QUARTER' || (!!dateRange?.from && !!dateRange?.to),
        // Chuyển đổi dữ liệu ngay trong tầng Query
        select: (rawData: StatusReportItem[]) => {
            const filtered = rawData.filter((item) => item.totalCount > 0)
            const chartData = filtered.map((item) => ({
                name: STATUS_CONFIG[item.isActived]?.label || `Trạng thái ${item.isActived}`,
                value: item.totalCount,
                fill: STATUS_CONFIG[item.isActived]?.color || '#cbd5e1',
                percentage: item.percentage
            }))
            const total = rawData.reduce((acc, curr) => acc + curr.totalCount, 0)
            return { chartData, total }
        }
    })

    const { data: getAllQuotationCards } = useQuery({
        queryKey: ['get-quotation-report-summary'],
        queryFn: () => welcomeApi.getQuotationReportSummary()
    })

    console.log('filterType', filterType)
    console.log('dateRange', dateRange)

    console.log('data', data)

    return (
        <div>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>

            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E]'>
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={['Quản lý khách hàng', 'Thống kê']} />
                    </div>

                    <div className=''>
                        <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-3 mb-3'>
                            <StatCard
                                title='Tổng khách hàng'
                                value={getAllQuotationCards?.totalCustomers ?? 0}
                                icon={<LayoutDashboard size={18} />}
                                bgIcon='bg-blue-50'
                                clIcon='text-blue-500'
                                // trend='+12% tháng này'
                            />
                            <StatCard
                                title='Tổng đơn hàng'
                                value={getAllQuotationCards?.totalQuotations}
                                icon={<Clock size={18} />}
                                bgIcon='bg-orange-50'
                                clIcon='text-orange-500'
                                // trend='Đang chờ xử lý'
                            />
                            <StatCard
                                title='Tổng giá trị các đơn hàng'
                                value={
                                    getAllQuotationCards?.totalQuotationAmount
                                        ? formatCurrency(getAllQuotationCards?.totalQuotationAmount)
                                        : 0
                                }
                                icon={<BadgePercent size={18} />}
                                bgIcon='bg-emerald-50'
                                clIcon='text-emerald-500'
                                // trend='+2.4%'
                            />
                        </div>

                        <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-7'>
                            <CategoryAnalysisChart />

                            <Card className='col-span-3 border-slate-200 py-3 rounded-sm shadow-none border gap-3'>
                                <div>
                                    <CardHeader className='px-3 py-0 gap-0'>
                                        <CardTitle className='text-base font-semibold flex items-center gap-2'>
                                            <ClipboardCheck className='h-4 w-4 text-blue-500' />
                                            Trạng thái tiếp nhận
                                        </CardTitle>
                                        <CardDescription className='text-xs'>Tỷ lệ xử lý quy trình</CardDescription>
                                    </CardHeader>
                                </div>

                                <div className='flex items-center gap-2 px-3'>
                                    <div className='flex items-center gap-2 px-3 flex-wrap'>
                                        {/* 1. SELECT NĂM */}
                                        <Select
                                            value={selectedDate.getFullYear().toString()}
                                            onValueChange={(y) => {
                                                setFilterType('YEAR')
                                                setSelectedQuarter('') // Reset quý
                                                setSelectedDate(new Date(selectedDate.setFullYear(parseInt(y))))
                                            }}
                                        >
                                            <SelectTrigger className='h-8! w-[100px] text-[11px] border-slate-200 bg-white rounded!'>
                                                <SelectValue placeholder='Năm' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {years.map((y) => (
                                                    <SelectItem key={y} value={y.toString()}>
                                                        {y}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        {/* 2. SELECT THÁNG */}
                                        <Select
                                            value={
                                                filterType === 'MONTH' || filterType === 'DAY'
                                                    ? (selectedDate.getMonth() + 1).toString()
                                                    : ''
                                            }
                                            onValueChange={(m) => {
                                                setFilterType('MONTH')
                                                setSelectedQuarter('') // Reset quý
                                                const newDate = new Date(selectedDate)
                                                newDate.setMonth(parseInt(m) - 1)
                                                setSelectedDate(newDate)
                                            }}
                                        >
                                            <SelectTrigger className='h-8! w-[100px] text-[11px] border-slate-200 bg-white rounded!'>
                                                <SelectValue placeholder='Tháng' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {months.map((m, i) => (
                                                    <SelectItem key={i} value={(i + 1).toString()}>
                                                        {m}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        {/* 3. CHỌN NGÀY (Sử dụng Popover Calendar cho chuyên nghiệp) */}
                                        <Select
                                            value={filterType === 'DAY' ? selectedDate.getDate().toString() : ''}
                                            onValueChange={(v) => handleDateChange('DAY', v)}
                                        >
                                            <SelectTrigger
                                                className={`h-8! w-[100px] text-[11px] rounded! ${
                                                    filterType === 'DAY'
                                                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                                                        : 'border-slate-200'
                                                }`}
                                            >
                                                <SelectValue placeholder='Ngày' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {daysInMonth.map((d) => (
                                                    <SelectItem key={d} value={d.toString()}>
                                                        Ngày {d}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        {/* 4. SELECT QUÝ */}
                                        <Select
                                            value={selectedQuarter}
                                            onValueChange={(q) => {
                                                setFilterType('QUARTER')
                                                setSelectedQuarter(q)
                                                // Khi chọn Quý: Gọi hàm tính range dựa trên năm hiện tại của selectedDate
                                                const range = getQuarterRange(parseInt(q), selectedDate.getFullYear())
                                                setDateRange(range)
                                            }}
                                        >
                                            <SelectTrigger className='h-8! w-[100px] text-[11px] border-orange-200 bg-orange-50/50 text-orange-700 rounded!'>
                                                <SelectValue placeholder='Chọn Quý' />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value='1'>Quý 1</SelectItem>
                                                <SelectItem value='2'>Quý 2</SelectItem>
                                                <SelectItem value='3'>Quý 3</SelectItem>
                                                <SelectItem value='4'>Quý 4</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <CardContent className='h-[220px] p-3'>
                                    <div className='flex items-center justify-center h-full w-full gap-6'>
                                        <div className='w-1/2 h-full'>
                                            <ResponsiveContainer width='100%' height='100%'>
                                                <PieChart>
                                                    <Pie
                                                        data={data?.chartData}
                                                        cx='50%'
                                                        cy='50%'
                                                        innerRadius={0} // Trả về 0 theo code gốc
                                                        outerRadius={95}
                                                        paddingAngle={2}
                                                        dataKey='value'
                                                    >
                                                        {data?.chartData?.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={0} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip content={<CustomTooltipPie />} />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <div className='w-1/2 flex flex-col justify-center gap-3'>
                                            {data?.chartData?.map((entry, index) => (
                                                <div key={index} className='flex items-center gap-3 justify-between'>
                                                    <div className='flex items-center gap-2'>
                                                        <span
                                                            className='w-3 h-3 rounded-full shrink-0'
                                                            style={{ backgroundColor: entry.fill }}
                                                        />
                                                        <span className='text-[11px] font-medium text-slate-600'>
                                                            {entry.name}
                                                        </span>
                                                    </div>

                                                    <span className='text-[13px] font-bold text-slate-800'>
                                                        {entry.value.toLocaleString()}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}

const CustomTooltipPie = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload // Lấy dữ liệu từ miếng bánh đang hover
        return (
            <div className='bg-white p-3 border border-slate-100 shadow-xl rounded-sm flex flex-col gap-y-1.5 min-w-[120px]'>
                <p className='text-[11px] font-bold text-slate-400'>Trạng thái</p>
                <div className='flex items-center justify-between gap-x-4'>
                    <div className='flex items-center gap-1.5'>
                        {/* Chấm tròn lấy màu động từ dữ liệu payload */}
                        <div className='w-2 h-2 rounded-full' style={{ backgroundColor: data.color }} />
                        <span className='text-[12px] font-semibold text-slate-700 leading-none'>{data.name}:</span>
                    </div>
                    <span className='text-[12px] font-black text-slate-900 leading-none'>{data.value.toLocaleString()}</span>
                </div>
            </div>
        )
    }
    return null
}

const StatCard = ({ title, value, icon, bgIcon, clIcon, trend }: any) => (
    <Card className=' py-3 shadow-none rounded-sm gap-2.5'>
        <CardHeader className='flex flex-row items-center justify-between px-3 py-0 space-y-0'>
            <CardTitle className='text-sm font-medium'>{title}</CardTitle>
            <div className={`p-1.5 rounded-md ${bgIcon} ${clIcon}`}>{icon}</div>
        </CardHeader>
        <CardContent className='px-3 py-0'>
            <div className='text-xl font-bold text-slate-900'>{value}</div>
            <p className='text-[11px] text-muted-foreground mt-1 font-medium'>{trend}</p>
        </CardContent>
    </Card>
)

const CategoryAnalysisChart = (start, end) => {
    const {
        data: categoryData,
        isLoading,
        isFetching
    } = useQuery({
        queryKey: ['categoryAnalysis', start, end],
        queryFn: async () => {
            return welcomeApi.getServiceTypeReport(start, end)
        },
        // Map data theo format của Recharts
        select: (rawData) => {
            const chartData = rawData.map((item) => ({
                name: item.serviceTypeName,
                value: item.totalOrderCounts
            }))

            // Tính tổng số lượng từ dữ liệu trả về
            const total = chartData.reduce((acc, curr) => acc + curr.value, 0)

            return { chartData, total }
        }
    })

    return (
        <Card className='col-span-4 border-slate-200 overflow-hidden py-3 rounded-sm shadow-none border gap-3'>
            <CardHeader className='px-3 py-0 flex flex-row items-center justify-between'>
                <div>
                    <CardTitle className='text-base font-semibold flex items-center gap-2'>
                        <BarChart3 className='h-4 w-4 text-blue-500' />
                        Phân tích nhóm khách hàng
                    </CardTitle>
                    <CardDescription className='text-xs font-medium text-slate-500'>
                        Dữ liệu chi tiết các nhóm khách hàng
                    </CardDescription>
                </div>
                <span className='text-sm font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100'>
                    {categoryData?.total?.toLocaleString() ?? 0}
                </span>
            </CardHeader>

            <CardContent className='h-[280px] p-3 relative'>
                {isLoading ? (
                    <div className='flex h-full items-center justify-center'>
                        <Loader2 className='h-6 w-6 animate-spin text-blue-500' />
                    </div>
                ) : (
                    <>
                        <ResponsiveContainer width='100%' height='100%'>
                            <BarChart
                                data={categoryData?.chartData}
                                // margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
                                margin={{ top: 20, right: 20, left: 20, bottom: 40 }}
                            >
                                <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#f1f5f9' />
                                <XAxis
                                    dataKey='name'
                                    label={{
                                        value: 'Tên nhóm khách hàng',
                                        position: 'bottom', // rõ ràng hơn insideBottom
                                        offset: 10,
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    interval={0} // Hiển thị đầy đủ tên các cột
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    label={{
                                        value: 'Số lượng',
                                        angle: -90,
                                        position: 'left',
                                        offset: 10,
                                        fill: '#64748b',
                                        fontSize: 12
                                    }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc', radius: 4 }}
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            return (
                                                <div className='bg-white p-2 border rounded-md shadow-sm text-xs'>
                                                    <p className='font-bold text-slate-700'>{payload[0].payload.name}</p>
                                                    <p className='text-blue-600'>
                                                        Số lượng: {payload[0].value?.toLocaleString()}
                                                    </p>
                                                </div>
                                            )
                                        }
                                        return null
                                    }}
                                />
                                <Bar dataKey='value' fill='#3b82f6' radius={[4, 4, 0, 0]} barSize={40}>
                                    {categoryData?.chartData?.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#60a5fa'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </>
                )}

                {/* Hiệu ứng loading nhẹ khi đang refetch dữ liệu */}
                {isFetching && !isLoading && (
                    <div className='absolute top-2 right-2'>
                        <Loader2 className='h-3 w-3 animate-spin text-slate-300' />
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default WelcomeDashboard
