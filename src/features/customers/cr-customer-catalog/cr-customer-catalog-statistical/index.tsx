import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { LayoutDashboard, Utensils, Box, Clock } from 'lucide-react'
import { LangSwitch } from '~/components/lang-swich'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { Main } from '~/layouts/main'
import { Breadcrumb } from '~/components/bread-crumb'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/shadcn/card'
import { Header } from '~/layouts/header'
import { Search } from '~/layouts/search'
import { useState } from 'react'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { QuotationConfirmation } from '~/features/labs/quotations/quotation-add/quotation-confirmation'

const statusData = [
    { name: 'Đã tiếp nhận', value: 400, color: '#3b82f6' },
    { name: 'Đang thực hiện', value: 300, color: '#10b981' },
    { name: 'Hoàn thành', value: 200, color: '#8b5cf6' },
    { name: 'Hủy bỏ', value: 100, color: '#ef4444' }
]

const categoryData = [
    { name: 'Ăn uống', value: 4500 },
    { name: 'Thực phẩm', value: 3200 },
    { name: 'Đồ uống', value: 2800 },
    { name: 'Trái cây', value: 2100 },
    { name: 'Gia vị', value: 1500 },
    { name: 'Đồ khô', value: 1200 }
]

const Dashboard = () => {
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
                        <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-4 mb-3'>
                            <StatCard
                                title='Tổng khách hàng'
                                value='1,284'
                                icon={<LayoutDashboard size={18} />}
                                bgIcon='bg-blue-50'
                                clIcon='text-blue-500'
                                trend='+12% tháng này'
                            />
                            <StatCard
                                title='Tiếp nhận'
                                value='400' // Khớp với value 'Đã tiếp nhận' trong statusData
                                icon={<Clock size={18} />}
                                bgIcon='bg-orange-50'
                                clIcon='text-orange-500'
                                trend='Đang chờ xử lý'
                            />
                            <StatCard
                                title='Nhóm ăn uống'
                                value='4,500' // Khớp với value 'Ăn uống' trong categoryData
                                icon={<Utensils size={18} />}
                                bgIcon='bg-emerald-50'
                                clIcon='text-emerald-500'
                                trend='+2.4%'
                            />
                            <StatCard
                                title='Nhóm thực phẩm'
                                value='3,200' // Khớp với value 'Thực phẩm' trong categoryData
                                icon={<Box size={18} />}
                                bgIcon='bg-purple-50'
                                clIcon='text-purple-500'
                                trend='Ổn định'
                            />
                        </div>

                        <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-7'>
                            {/* Cột - Phân tích nhóm hàng (Chiếm 4) */}
                            <Card className='col-span-4 border-slate-200 overflow-hidden py-3 rounded-sm shadow-none border'>
                                <CardHeader className='px-3 py-0'>
                                    <CardTitle className='text-base font-semibold'>Phân tích Nhóm Hàng</CardTitle>
                                    <CardDescription className='text-xs'>Dữ liệu chi tiết các ngành hàng chủ lực</CardDescription>
                                </CardHeader>
                                <CardContent className='h-[350px] p-3  gap-3'>
                                    <ResponsiveContainer width='100%' height='100%'>
                                        <BarChart data={categoryData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#f1f5f9' />
                                            <XAxis
                                                dataKey='name'
                                                axisLine={false}
                                                tickLine={false}
                                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                            />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc', radius: 4 }} />
                                            <Bar
                                                dataKey='value'
                                                label='nhóm hàng'
                                                fill='#3b82f6'
                                                radius={[4, 4, 0, 0]}
                                                barSize={40}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>

                            {/* Tròn - Trạng thái (Chiếm 3) */}
                            <Card className='col-span-3 border-slate-200 py-3 rounded-sm shadow-none border'>
                                <CardHeader className='px-3 py-0'>
                                    <CardTitle className='text-base font-semibold'>Trạng thái tiếp nhận</CardTitle>
                                    <CardDescription className='text-xs'>Tỷ lệ xử lý quy trình</CardDescription>
                                </CardHeader>
                                <CardContent className='h-[350px] p-3 flex flex-col items-center gap-3'>
                                    <ResponsiveContainer width='100%' height='100%'>
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                cx='50%'
                                                cy='50%'
                                                innerRadius={65}
                                                outerRadius={85}
                                                paddingAngle={5}
                                                dataKey='value'
                                            >
                                                {statusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomTooltipPie />} />
                                            <Legend iconType='circle' wrapperStyle={{ fontSize: '12px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className='mt-4 text-sm text-muted-foreground text-center'>
                                        Tổng số 1,000 tiến trình đang được theo dõi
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

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className='bg-white p-2 border border-slate-100 shadow-md rounded-sm text-[11px]'>
                <p className='font-semibold text-slate-500 mb-0.5'>{label}</p>
                <div className='flex items-center gap-2'>
                    <div className='w-1.5 h-1.5 rounded-full bg-blue-500' />
                    <span className='text-slate-900 font-bold'>{payload[0].value.toLocaleString()}</span>
                </div>
            </div>
        )
    }
    return null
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

// StatCard Component giữ nguyên style padding 12px và border nhỏ
const StatCard = ({ title, value, icon, bgIcon, clIcon, trend }: any) => (
    <Card className='border-slate-200 py-3 shadow-none border rounded-sm gap-2.5'>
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

export default Dashboard
