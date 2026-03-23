import { useQuery } from '@tanstack/react-query'
import { Check, User, Users, X } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CustomCard } from '~/components/customs/cus-card'
import { CustomPieChart } from '~/components/customs/cus-chart'
import { LangSwitch } from '~/components/lang-swich'
import LangText from '~/components/lang-text'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { postApi } from '~/features/communications/co-posts/co-post.api'
import { reportApi } from '~/features/hrm/reports/report.api'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { useAuthStore } from '~/stores/auth.store'
import { formatTimeAgo, toTitleCase } from '~/utils/format'
import { Avatar, AvatarFallback, AvatarImage } from '~/shadcn/avatar'
import { Button } from '~/shadcn/button'
import empty from '~/assets/imgs/empty.png'
import QuotationListByDate from './list-quotation'
import { ModeToggle } from '~/components/customs/mode-toggle'

export function Dashboard() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()

    // --- Data Fetching ---
    const { data: reportEmployeeTotal } = useQuery({
        queryKey: ['report-employee-total', info?.companyId],
        queryFn: () => reportApi.getEmployeeTotal(Number(info?.companyId)),
        enabled: !!info?.companyId
    })

    const {
        data: reportEmployeeDepartment,
        isLoading: isLoadingDepartment,
        error: errorDepartment
    } = useQuery({
        queryKey: ['report-employee-department', info?.companyId],
        queryFn: () => reportApi.getEmployeeDepartment(Number(info?.companyId)),
        enabled: !!info?.companyId
    })

    const { data: reportEmployeeRole } = useQuery({
        queryKey: ['report-employee-role', info?.companyId],
        queryFn: () => reportApi.getEmployeeRole(Number(info?.companyId)),
        enabled: !!info?.companyId
    })

    const { data: reportEmployeeTraMajor } = useQuery({
        queryKey: ['report-employee-tra-major', info?.companyId],
        queryFn: () => reportApi.getEmployeeTraMajor(Number(info?.companyId)),
        enabled: !!info?.companyId
    })

    const { data: latestPosts, isLoading: isLoadingPosts } = useQuery({
        queryKey: ['latest-posts', info?.companyId],
        queryFn: () => postApi.getFiltered({ pageSize: 3, pageNumber: 1, isActived: 1 }),
        enabled: !!info?.companyId
    })

    // --- Chart Colors ---
    const FIXED_COLORS = useMemo(
        () => [
            '#3b82f6', // blue
            '#10b981', // green
            '#8b5cf6', // purple
            '#f59e0b', // orange
            '#ef4444', // red
            '#06b6d4', // cyan
            '#ec4899', // pink
            '#84cc16', // lime
            '#f97316', // orange-600
            '#6366f1', // indigo
            '#14b8a6', // teal
            '#a855f7' // purple-500
        ],
        []
    )

    const getFixedColor = useCallback((index: number) => FIXED_COLORS[index % FIXED_COLORS.length], [FIXED_COLORS])

    // --- Chart Data Preparation ---
    const departmentChartData = useMemo(
        () =>
            reportEmployeeDepartment && Array.isArray(reportEmployeeDepartment) && reportEmployeeDepartment.length > 0
                ? reportEmployeeDepartment
                      .filter((dept) => dept && dept.total > 0)
                      .map((dept, index) => ({
                          id: dept.id,
                          name: dept.name || dept.code || `Phòng ban ${index + 1}`,
                          value: dept.total || 0,
                          color: getFixedColor(index)
                      }))
                : [],
        [reportEmployeeDepartment, getFixedColor]
    )

    const roleChartData = useMemo(
        () =>
            reportEmployeeRole?.map((role, index) => ({
                id: role.id,
                name: role.name,
                value: role.total,
                color: getFixedColor(index)
            })) || [],
        [reportEmployeeRole, getFixedColor]
    )

    const traMajorChartData = useMemo(
        () =>
            reportEmployeeTraMajor?.map((major, index) => ({
                id: major.id,
                name: major.name,
                value: major.total,
                color: getFixedColor(index)
            })) || [],
        [reportEmployeeTraMajor, getFixedColor]
    )

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className='ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full'>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        {/* <ModeToggle /> */}
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E] overflow-y-auto'>
                <div className='space-y-4'>
                    <QuotationListByDate />

                    <div className='flex items-center justify-between'>
                        <h1 className='text-base font-bold text-gray-800 dark:text-gray-100'>Tổng quan nhân sự</h1>
                    </div>

                    {/* Combined Employee Overview - Stats + Charts in one row */}
                    <div className='grid grid-cols-1 lg:grid-cols-4 gap-3'>
                        {/* Left: Employee Stats - List Style */}
                        <CustomCard className='p-0 overflow-hidden lg:col-span-1'>
                            <div className='divide-y divide-gray-100 dark:divide-gray-800'>
                                <StatsRow
                                    label={<LangText langKey='ERP_HR_TB_TOTAL_EMP' />}
                                    value={reportEmployeeTotal?.[0]?.employeeTotal}
                                    icon={Users}
                                    iconColor='text-blue-600'
                                    iconBg='bg-blue-50 dark:bg-blue-900/20'
                                />
                                <StatsRow
                                    label={<LangText langKey='ERP_CR_ACTION_WORKING' />}
                                    value={reportEmployeeTotal?.[0]?.activeEmployeesTotal}
                                    icon={Check}
                                    iconColor='text-green-600'
                                    iconBg='bg-green-50 dark:bg-green-900/20'
                                />
                                <StatsRow
                                    label={<LangText langKey='ERP_CR_ACTION_STOP_WORKING' />}
                                    value={reportEmployeeTotal?.[0]?.inactiveEmployeesTotal}
                                    icon={X}
                                    iconColor='text-gray-600'
                                    iconBg='bg-gray-50 dark:bg-gray-800'
                                />
                                <StatsRow
                                    label='Nam (Đang làm việc)'
                                    value={reportEmployeeTotal?.[0]?.activeEmployeesMaleTotal}
                                    icon={User}
                                    iconColor='text-sky-600'
                                    iconBg='bg-sky-50 dark:bg-sky-900/20'
                                />
                                <StatsRow
                                    label='Nữ (Đang làm việc)'
                                    value={reportEmployeeTotal?.[0]?.activeEmployeesFemaleTotal}
                                    icon={User}
                                    iconColor='text-pink-600'
                                    iconBg='bg-pink-50 dark:bg-pink-900/20'
                                    isLast
                                />
                            </div>
                        </CustomCard>

                        {/* Right: Charts - 3 columns */}
                        <div className='lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-3'>
                            {/* Department Chart */}
                            <ChartCard
                                title={<LangText langKey='ERP_HR_EMP_FORM_DEPARTMENT' />}
                                data={departmentChartData}
                                isLoading={isLoadingDepartment}
                                error={errorDepartment}
                                totalLabel={departmentChartData.length}
                            />

                            {/* Role Chart */}
                            <ChartCard
                                title={<LangText langKey='ERP_HR_EMP_FORM_ROLE' />}
                                data={roleChartData}
                                totalLabel={roleChartData.length}
                            />

                            {/* Training Major Chart */}
                            <ChartCard
                                title={<LangText langKey='ERP_HR_EMP_FORM_TRAIN_MAJOR' />}
                                data={traMajorChartData}
                                totalLabel={traMajorChartData.length}
                            />
                        </div>
                    </div>

                    {/* Latest Notifications Section */}
                    <CustomCard className='p-4 pt-3 space-y-3'>
                        <div className='flex items-center justify-between pb-4'>
                            <div className='font-semibold text-gray-800 dark:text-gray-100'>Thông báo mới</div>
                            <Button
                                variant='link'
                                className='h-auto p-0 text-sm text-blue-600 dark:text-blue-400 font-normal hover:no-underline hover:opacity-80'
                                onClick={() => navigate('/communications-feeds')}
                            >
                                Xem tất cả
                            </Button>
                        </div>
                        {isLoadingPosts ? (
                            <div className='flex items-center justify-center p-4'>
                                <div className='text-sm text-muted-foreground'>Đang tải thông báo...</div>
                            </div>
                        ) : latestPosts?.items && latestPosts.items.length > 0 ? (
                            <div className='space-y-4'>
                                {latestPosts.items.map((post) => (
                                    <div
                                        key={post.id}
                                        className='flex gap-3 items-start pb-3 border-b border-gray-100 dark:border-gray-800 last:border-0 last:pb-0'
                                    >
                                        {/* Avatar */}
                                        <Avatar className='translate-y-1 h-9 w-9'>
                                            <AvatarImage
                                                src={post.employeeInfo?.empImage || ''}
                                                alt={post.employeeInfo?.empFirstName}
                                            />
                                            <AvatarFallback>{post.employeeInfo?.empFirstName?.charAt(0)}</AvatarFallback>
                                        </Avatar>

                                        {/* Content */}
                                        <div className='flex-1 space-y-1'>
                                            {/* Header with Title and Topic */}
                                            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1'>
                                                <div
                                                    className='font-semibold text-sm text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer line-clamp-1'
                                                    onClick={() =>
                                                        navigate(
                                                            `/communications-feeds?postTitle=${encodeURIComponent(
                                                                post.postTitle
                                                            )}`
                                                        )
                                                    }
                                                >
                                                    {post.postTitle}
                                                </div>
                                                <div className='flex items-center'>
                                                    {/* Author Info */}
                                                    <div className='flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 '>
                                                        <span>
                                                            {toTitleCase(post.employeeInfo?.empFirstName || '')}{' '}
                                                            {toTitleCase(post.employeeInfo?.empLastName || '')}
                                                        </span>
                                                        {/* Department - check if exists in data or omit */}
                                                        {(post.employeeInfo as any).departmentName && (
                                                            <>
                                                                <span>•</span>
                                                                <span>{(post.employeeInfo as any).departmentName}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                    <span className='text-xs text-gray-400 shrink-0 mx-2'>•</span>
                                                    <div className='text-xs text-gray-400 shrink-0'>
                                                        {formatTimeAgo(post?.postCreatedDate)}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Topic Badge */}
                                            {post.topicCatalog && (
                                                <span className='inline-flex items-center rounded-sm bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:text-blue-300 ring-1 ring-inset ring-blue-700/10'>
                                                    {post.topicCatalog.tpName}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className='text-center py-4 text-sm text-muted-foreground'>
                                <img src={empty} alt='No data' className='w-[200px] object-cover mx-auto' />
                                <p className='text-gray-400 dark:text-gray-400 mt-2 text-sm'>Chưa có thông báo nào</p>
                            </div>
                        )}
                    </CustomCard>
                </div>
            </Main>
        </div>
    )
}

function StatsRow({
    label,
    value,
    icon: Icon,
    iconBg
}: {
    label: React.ReactNode
    value: number | undefined
    icon: any
    iconColor: string
    iconBg: string
    isLast?: boolean
}) {
    // Determine light background color and text color
    const bgColors = iconBg.includes('blue')
        ? { bg: 'bg-blue-100 hover:bg-blue-200', text: 'text-blue-900', icon: 'text-blue-600' }
        : iconBg.includes('green')
          ? { bg: 'bg-green-100 hover:bg-green-200', text: 'text-green-900', icon: 'text-green-600' }
          : iconBg.includes('gray')
            ? { bg: 'bg-gray-100 hover:bg-gray-200', text: 'text-gray-900', icon: 'text-gray-600' }
            : iconBg.includes('sky')
              ? { bg: 'bg-sky-100 hover:bg-sky-200', text: 'text-sky-900', icon: 'text-sky-600' }
              : { bg: 'bg-pink-100 hover:bg-pink-200', text: 'text-pink-900', icon: 'text-pink-600' }

    return (
        <div className={`flex items-center justify-between px-4 py-3 ${bgColors.bg} transition-all duration-200`}>
            <div className='flex items-center gap-3'>
                <div className={iconBg}>
                    <Icon className={`size-5 ${bgColors.icon}`} />
                </div>
                <div className={`text-sm font-medium ${bgColors.text}`}>{label}</div>
            </div>
            <div className={`text-2xl font-bold ${bgColors.text}`}>{value ?? '--'}</div>
        </div>
    )
}

// Sub-component for Chart + Legend (Side by Side)
function ChartCard({
    title,
    data,
    isLoading,
    error,
    totalLabel
}: {
    title: React.ReactNode
    data: any[]
    isLoading?: boolean
    error?: any
    totalLabel?: string | number
}) {
    return (
        <CustomCard className='flex flex-col h-full'>
            <div className='py-2 px-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center'>
                <div className='font-semibold text-sm text-gray-700 dark:text-gray-300'>{title}</div>
                {totalLabel !== undefined && (
                    <span className='text-xs bg-white dark:bg-gray-700 px-2 py-0.5 rounded border dark:border-gray-600 text-gray-500 dark:text-gray-400'>
                        {totalLabel}
                    </span>
                )}
            </div>

            <div className='flex-1 p-3'>
                {isLoading ? (
                    <div className='flex items-center justify-center h-[200px]'>
                        <div className='text-xs text-muted-foreground'>Đang tải...</div>
                    </div>
                ) : error ? (
                    <div className='flex items-center justify-center h-[200px]'>
                        <div className='text-xs text-red-500'>Lỗi tải dữ liệu</div>
                    </div>
                ) : (
                    <div className='flex items-start gap-4'>
                        {/* Chart - Left */}
                        <div className='shrink-0 pt-1'>
                            <CustomPieChart data={data} size={120} totalLabel={totalLabel} />
                        </div>

                        {/* Legend - Right (Limited height with scroll) */}
                        <div className='flex-1 min-w-0 max-h-[160px] overflow-y-auto custom-scrollbar pr-1'>
                            <div className='space-y-2'>
                                {data.map((item, index) => (
                                    <div
                                        key={index}
                                        className='flex items-center justify-between text-xs group hover:bg-gray-50 dark:hover:bg-gray-800/50 p-1 rounded transition-colors'
                                    >
                                        <div className='flex items-center gap-1.5 flex-1 min-w-0'>
                                            <div
                                                className='w-2.5 h-2.5 rounded-full shrink-0'
                                                style={{ backgroundColor: item.color }}
                                            />
                                            <span
                                                className='truncate text-gray-600 dark:text-gray-400 font-medium'
                                                title={item.name}
                                            >
                                                {item.name}
                                            </span>
                                        </div>
                                        <span className='font-semibold text-gray-800 dark:text-gray-200 ml-1.5 shrink-0'>
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </CustomCard>
    )
}
