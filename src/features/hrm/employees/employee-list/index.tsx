import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import ExcelJS from 'exceljs'
// import { saveAs } from 'file-saver' // bun doesn't like this import style with some setups, dynamic import or standard import works if calling .saveFn
import { saveAs } from 'file-saver'
import { Check, EyeIcon, Pencil, PlusIcon, RefreshCw, Search as SearchIcon, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomCard } from '~/components/customs/cus-card'
import { CustomPieChart } from '~/components/customs/cus-chart'
import {
    CustomAlertDialog,
    CustomAlertDialogAction,
    CustomAlertDialogCancel,
    CustomAlertDialogContent,
    CustomAlertDialogDescription,
    CustomAlertDialogFooter,
    CustomAlertDialogHeader,
    CustomAlertDialogTitle
} from '~/components/customs/cus-dialog-alert'
import { useSidebar } from '~/components/customs/cus-sidebar'

// import { DataTable } from '~/components/customs/data-table'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { Input } from '~/shadcn/input'
import { useAuthStore } from '~/stores/auth.store'
import { EmployeeTable } from './grouped-employee-table'

import { SortToggleButton } from '~/components/customs/cus-button-sort-table/cus-button-sort-table'
import { CusSelectDropdown } from '~/components/customs/cus-select/cus-select'
import LangText from '~/components/lang-text'
import { queryClient } from '~/config/query-client.config'
import { companyDepartmentApi } from '~/features/category/cate-company/company-department.api'
import { usePermission } from '~/hooks/use-permissions'
import { employeeRoleApi } from '../../defines/hr-define-employee-roles/hr-define-employee-role.api'
import { reportApi } from '../../reports/report.api'
import { employeeApi } from '../employee.api'
import { columns } from './columns'
import ButtonAddShortCut from '~/components/customs/buttons-action-form/btn-add-shortcut'

export default function EmployeeList() {
    const t = useTrans()
    const { info } = useAuthStore()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { canAdd } = usePermission()
    const page = Number(searchParams.get('page')) || 1
    const pageSize = Number(searchParams.get('pageSize')) || 50
    const keywordParam = searchParams.get('keyword') || ''
    const isDescendingParam = searchParams.get('isDescending') === 'true'

    const positionIdParam = searchParams.get('positionId')
    const departmentIdParam = searchParams.get('departmentId')
    const degreeIdParam = searchParams.get('degreeId')
    const traMajIdParam = searchParams.get('traMajId')
    const isActivedParam = searchParams.get('isActived') ?? undefined

    console.log('isActivedParam', isActivedParam)

    // Nếu param là 'all' thì status là undefined (lấy tất cả)
    // Nếu param null/undefined thì mặc định là '1' (đang làm việc)
    // Nếu param có giá trị khác thì lấy giá trị đó
    const currentStatus = isActivedParam === 'all' ? undefined : (isActivedParam ?? 1)

    const [keyword, setKeyword] = useState(keywordParam)
    const [rowSelection, setRowSelection] = useState({})
    const { state: sidebarState } = useSidebar()

    // Calculate sidebar offset for floating action bar
    // Sidebar: expanded = 256px (16rem), collapsed = 48px (3rem)
    const sidebarOffset = sidebarState === 'expanded' ? 128 : 24 // Half of sidebar width

    // Sync local keyword state with URL param
    useEffect(() => {
        setKeyword(keywordParam)
    }, [keywordParam])

    // Debounce search update
    useEffect(() => {
        const timer = setTimeout(() => {
            if (keyword !== keywordParam) {
                setSearchParams((prev) => {
                    if (keyword) {
                        prev.set('keyword', keyword)
                    } else {
                        prev.delete('keyword')
                    }
                    prev.set('page', '1') // Reset to page 1 on search
                    return prev
                })
            }
        }, 500)

        return () => clearTimeout(timer)
    }, [keyword, keywordParam, setSearchParams])

    const {
        data: infiniteData,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useInfiniteQuery({
        queryKey: [
            'employees',
            info?.companyId,
            100, // Fixed pageSize for infinite scroll
            keywordParam,
            isDescendingParam,
            positionIdParam,
            degreeIdParam,
            departmentIdParam,
            traMajIdParam,
            isActivedParam,
            searchParams.get('sortBy') || 'empCode asc'
        ],
        queryFn: ({ pageParam = 1 }) =>
            employeeApi.getAll({
                companyId: Number(info.companyId),
                isActived: currentStatus !== undefined ? Number(currentStatus) : undefined,
                pageNumber: pageParam as number,
                pageSize: 50,
                search: keywordParam,
                isDescending: isDescendingParam,
                empRoleId: positionIdParam ? Number(positionIdParam) : undefined,
                degreeId: degreeIdParam ? Number(degreeIdParam) : undefined,
                departmentId: departmentIdParam ? Number(departmentIdParam) : undefined,
                traMajId: traMajIdParam ? Number(traMajIdParam) : undefined,
                sortBy: searchParams.get('sortBy') || 'empCode asc'
            }),
        getNextPageParam: (lastPage) => {
            return lastPage.pageNumber < lastPage.totalPages ? lastPage.pageNumber + 1 : undefined
        },
        initialPageParam: 1,
        enabled: !!info
    })

    // Memoize allEmployees để tránh tính toán lại mỗi lần render
    const allEmployees = useMemo(() => infiniteData?.pages.flatMap((page) => page.items) || [], [infiniteData])

    console.log('allEmployees', allEmployees)

    const observer = useRef<IntersectionObserver>(null)
    const lastElementRef = useCallback(
        (node: HTMLDivElement) => {
            if (isLoading || isFetchingNextPage) return
            if (observer.current) observer.current.disconnect()
            observer.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && hasNextPage) {
                    fetchNextPage()
                }
            })
            if (node) observer.current.observe(node)
        },
        [isLoading, isFetchingNextPage, hasNextPage, fetchNextPage]
    )

    // Fetch positions for filter
    const { data: positions } = useQuery({
        queryKey: ['employee-roles'],
        queryFn: () => employeeRoleApi.getAll(),
        select: (data) => data?.map((role: any) => ({ id: role.id, name: role.empRoleName }))
    })

    // Fetch degrees for filter
    // const { data: degrees } = useQuery({
    //     queryKey: ['degrees'],
    //     queryFn: () => degreeApi.getAll(),
    //     select: (data) => data?.map((degree: any) => ({ id: degree.id, name: degree.degreeName }))
    // })

    const { data: departmentDataOptions } = useQuery({
        queryKey: ['departments'],
        queryFn: () => companyDepartmentApi.getAll(Number(info?.companyId)),
        select: (data) =>
            data?.map((department) => ({
                id: department.departmentInfo.id,
                name: department.departmentInfo.departmentName,
                childrens: department?.childrens
            }))
    })

    console.log('departmentDataOptions', departmentDataOptions)

    // Removed console.log for performance

    // Fetch all employees for statistics (limited to 1000 for performance)
    const { data: allEmployeesData, refetch: refetchAllEmployees } = useQuery({
        queryKey: ['employees-stats', info?.companyId],
        queryFn: () =>
            employeeApi.getAll({
                companyId: Number(info?.companyId),
                pageNumber: 1,
                pageSize: 1000
            }),
        enabled: !!info?.companyId
    })

    // Report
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

    // Prepare options for Training Major filter
    const traMajorOptions = useMemo(() => {
        return (
            reportEmployeeTraMajor?.map((item) => ({
                id: item.id,
                name: item.name
            })) || []
        )
    }, [reportEmployeeTraMajor])

    // Màu cố định cho các biểu đồ - move outside component or memoize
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

    // Lấy màu theo index, lặp lại nếu cần
    const getFixedColor = useCallback((index: number) => FIXED_COLORS[index % FIXED_COLORS.length], [FIXED_COLORS])

    const handleFilterChange = useCallback(
        (key: string, value?: string) => {
            setSearchParams((prev) => {
                if (value) {
                    prev.set(key, value)
                } else {
                    prev.delete(key)
                }
                prev.set('page', '1')
                return prev
            })
        },
        [setSearchParams]
    )

    const toggleSort = useCallback(() => {
        setSearchParams((prev) => {
            const newIsDescending = !isDescendingParam
            prev.set('isDescending', String(newIsDescending))
            // Sort theo ngày tham gia (empJoinedDate) để hiển thị mới nhất/cũ nhất
            prev.set('sortBy', `empJoinedDate ${newIsDescending ? 'desc' : 'asc'}`)
            prev.set('page', '1') // Reset về page 1 khi đổi sort
            return prev
        })
    }, [isDescendingParam, setSearchParams])

    const handleSortBy = useCallback(
        (column: string) => {
            setSearchParams((prev) => {
                const currentSort = prev.get('sortBy')
                if (currentSort === `${column} asc`) {
                    prev.delete('sortBy')
                } else {
                    prev.set('sortBy', `${column} asc`)
                }
                prev.set('page', '1')
                return prev
            })
        },
        [setSearchParams]
    )

    const handleChartClick = useCallback(
        (paramKey: string, item: any) => {
            if (item.id) {
                handleFilterChange(paramKey, String(item.id))
            }
        },
        [handleFilterChange]
    )

    // Prepare chart data từ API reports - memoize to avoid recalculation
    const departmentChartData = useMemo(
        () =>
            reportEmployeeDepartment && Array.isArray(reportEmployeeDepartment) && reportEmployeeDepartment.length > 0
                ? reportEmployeeDepartment
                      .filter((dept) => dept && dept.total > 0) // Lọc các item có total > 0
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

    // const degreeChartData =
    //     reportEmployeeDegree?.map((degree, index) => ({
    //         name: degree.name,
    //         value: degree.total,
    //         color: getFixedColor(index)
    //     })) || []

    const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<{
        id: number
        name: string
        code: string
        isActived: 0 | 1
    } | null>(null)

    // Mutation cho ngừng làm việc (isActived = 0)
    const deactivateMutation = useMutation({
        mutationFn: (id: number) => employeeApi.updateStatus(id, { isActived: 0 }),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Ngừng làm việc nhân viên thành công'
            })
            refetchAllEmployees()
            queryClient.invalidateQueries({ queryKey: ['employees'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-total'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-department'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-role'] })
            setDeactivateDialogOpen(false)
            setSelectedEmployee(null)
        },
        onError: () => {
            toastError({
                keyLang: 'Ngừng làm việc nhân viên thất bại'
            })
        }
    })

    // Mutation cho xóa nhân viên
    const deleteMutation = useMutation({
        mutationFn: (id: number) => employeeApi.delete(id),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Xóa nhân viên thành công'
            })
            refetchAllEmployees()
            queryClient.invalidateQueries({ queryKey: ['employees'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-total'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-department'] })
            queryClient.invalidateQueries({ queryKey: ['report-employee-role'] })
            setDeleteDialogOpen(false)
            setSelectedEmployee(null)
        },
        onError: () => {
            toastError({
                keyLang: 'Xóa nhân viên thất bại'
            })
        }
    })

    // Handler cho ngừng làm việc
    const handleDeactivate = (id: number, name: string, code: string, isActived: 0 | 1) => {
        setSelectedEmployee({ id, name, code, isActived })
        setDeactivateDialogOpen(true)
    }

    // Handler cho xóa
    const handleDelete = (id: number, name: string, code: string, isActived: 0 | 1) => {
        setSelectedEmployee({ id, name, code, isActived })
        setDeleteDialogOpen(true)
    }

    const confirmDeactivate = () => {
        if (selectedEmployee) {
            deactivateMutation.mutate(selectedEmployee.id)
        }
    }

    const confirmDelete = () => {
        if (selectedEmployee) {
            deleteMutation.mutate(selectedEmployee.id)
        }
    }

    const handleExportExcel = async () => {
        if (!allEmployeesData?.items || allEmployeesData.items.length === 0) {
            toastError({ keyLang: 'ERP_HR_EMP_TOAST_NO_DATA' })
            return
        }

        const workbook = new ExcelJS.Workbook()
        const worksheet = workbook.addWorksheet('Danh sách nhân viên')

        // Define columns
        worksheet.columns = [
            { header: 'STT', key: 'stt', width: 5 },
            { header: 'Mã nhân viên', key: 'empCode', width: 15 },
            { header: 'Họ và tên đệm', key: 'empFirstName', width: 20 },
            { header: 'Tên', key: 'empLastName', width: 15 },
            { header: 'Giới tính', key: 'empGender', width: 10 },
            { header: 'Ngày sinh', key: 'empBirthday', width: 12 },
            { header: 'Số điện thoại', key: 'empTel', width: 15 },
            { header: 'Email', key: 'empEmail', width: 25 },
            { header: 'CCCD/CMND', key: 'empCitizenIdentity', width: 20 },
            { header: 'Ngày cấp', key: 'empCitizenIdentityDate', width: 12 },
            { header: 'Nơi cấp', key: 'empCitizenIdentityPlace', width: 20 },
            { header: 'Mã số thuế', key: 'empTaxCode', width: 15 },
            { header: 'Phòng ban', key: 'departmentName', width: 25 },
            { header: 'Chức vụ', key: 'empRoleName', width: 20 },
            { header: 'Bằng cấp', key: 'degreeName', width: 20 },
            { header: 'Ngành đào tạo', key: 'traMajName', width: 25 },
            { header: 'Tình trạng hôn nhân', key: 'maritalStatusName', width: 20 },
            { header: 'Dân tộc', key: 'nationName', width: 15 },
            { header: 'Tôn giáo', key: 'religionName', width: 15 },
            { header: 'Quốc tịch', key: 'countryName', width: 15 },
            { header: 'Nơi sinh', key: 'empPlaceOfBirth', width: 20 },
            { header: 'Địa chỉ thường trú', key: 'address', width: 40 },
            { header: 'Ngân hàng', key: 'bankName', width: 20 },
            { header: 'Số tài khoản', key: 'empAccountNumber', width: 20 },
            { header: 'Công ty', key: 'companyName', width: 25 },
            { header: 'Ngày vào làm', key: 'empJoinedDate', width: 15 },
            { header: 'Trạng thái', key: 'isActived', width: 15 }
        ]

        // Styling header row
        const headerRow = worksheet.getRow(1)
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' } }
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '4F81BD' } // Blue header
        }
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' }

        // Data processing
        allEmployeesData.items.forEach((item: any, index: number) => {
            const placeOfBirth = item.empPlaceOfBirthName?.fullName || ''
            // const fullName = `${item.empFirstName || ''} ${item.empLastName || ''}`.trim()
            const departmentName = item.employeeCompanyDepartment?.[0]?.departmentName || ''

            // Handle address safely
            let address = item.empPlaceOfResidenceAddress || ''
            if (item.ward?.wardsInfoV2?.fullName) {
                address += (address ? ', ' : '') + item.ward.wardsInfoV2.fullName
            }

            worksheet.addRow({
                stt: index + 1,
                empCode: item.empCode || '',
                empFirstName: item.empFirstName || '',
                empLastName: item.empLastName || '',
                empGender: item.empGender === false ? 'Nam' : item.empGender === true ? 'Nữ' : '',
                empBirthday: item.empBirthday ? new Date(item.empBirthday * 1000).toLocaleDateString('vi-VN') : '',
                empTel: item.empTel || '',
                empEmail: item.empEmail || '',
                empCitizenIdentity: item.empCitizenIdentity || '',
                empCitizenIdentityDate: item.empCitizenIdentityDate
                    ? new Date(item.empCitizenIdentityDate * 1000).toLocaleDateString('vi-VN')
                    : '',
                empCitizenIdentityPlace: item.empCitizenIdentityPlace || '',
                empTaxCode: item.empTaxCode || '',
                departmentName: departmentName,
                empRoleName: item.empRoleName || '',
                degreeName: item.degreeName || '',
                traMajName: item.traMajName || '',
                maritalStatusName: item.maritalStatusName || '',
                nationName: item.nationName || '',
                religionName: item.religionName || '',
                countryName: item.countryName || '',
                empPlaceOfBirth: placeOfBirth,
                address: address,
                bankName: item.bankName || '',
                empAccountNumber: item.empAccountNumber || '',
                companyName: item.employeeCompany?.name || '',
                empJoinedDate: item.empJoinedDate ? new Date(item.empJoinedDate * 1000).toLocaleDateString('vi-VN') : '',
                isActived: item.isActived === 1 ? 'Hoạt động' : item.isActived === 0 ? 'Ngừng làm việc' : ''
            })
        })

        // Border styling for all data
        worksheet.eachRow((row, rowNumber) => {
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
                if (rowNumber > 1) {
                    // Skip header data alignment
                    cell.alignment = { vertical: 'middle', wrapText: true }
                }
            })
        })

        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        saveAs(blob, `danh_sach_nhan_vien_${new Date().toISOString().split('T')[0]}.xlsx`)
    }

    return (
        <div className='flex flex-col h-screen'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            <Main className='flex-1 pb-14 bg-[#f9f9f9] dark:bg-[#1E1E1E] overflow-y-auto'>
                <div className='space-y-2'>
                    <div className='flex items-center justify-between'>
                        <Breadcrumb paths={[t('ERP_HR_MANAGEMENT'), t('ERP_HR_EMP_LIST')]} />
                        <div className='flex gap-2'>
                            {/* <div className='flex items-center gap-2'>
                                <CustomButton color={'success'} size={'sm'} onClick={handleExportExcel}>
                                    <FileSpreadsheet className='size-4' />
                                    <LangText langKey='ERP_HR_TB_EXPORT_EXCEL' />
                                </CustomButton>
                            </div> */}
                            {canAdd && (
                                <ButtonAddShortCut
                                    onExportExcel={handleExportExcel}
                                    onShortcutTriggered={() => navigate('/hrm/employee-add')}
                                />
                            )}
                        </div>
                    </div>

                    {/* Dashboard Overview - Single Row */}
                    {/* Dashboard Overview - Single Row */}
                    <div className='grid grid-cols-2 gap-2 md:grid-cols-5'>
                        {/* Total Employees Card - Centered */}
                        <CustomCard className='p-3 bg-blue-500 flex flex-col items-center justify-center'>
                            <div className='text-xs text-white mb-2'>
                                <LangText langKey='ERP_HR_TB_TOTAL_EMP' />
                            </div>
                            <div className='text-5xl font-bold text-white'>{reportEmployeeTotal?.[0]?.employeeTotal ?? '--'}</div>
                        </CustomCard>

                        {/* Active/Inactive Employees Card - Split Layout */}
                        <CustomCard className='flex flex-col justify-between gap-2'>
                            {/* Active Employees - Top */}
                            <div className='p-3  flex items-center rounded justify-between bg-green-500'>
                                <div className='flex flex-col'>
                                    <div className='text-xs text-white mb-1'>
                                        <LangText langKey='ERP_CR_ACTION_WORKING' />
                                    </div>
                                    <div className='text-3xl font-bold text-white'>
                                        {reportEmployeeTotal?.[0]?.activeEmployeesTotal ?? '--'}
                                    </div>
                                </div>
                                <Check className='size-6 text-white' />
                            </div>
                            {/* space */}
                            {/* <div className='h-px w-full bg-gray-200 dark:bg-gray-700 ' /> */}
                            {/* Inactive Employees - Bottom */}
                            <div className='p-3 flex rounded justify-between bg-gray-400'>
                                <div className='flex flex-col'>
                                    <div className='text-xs text-white mb-1'>
                                        <LangText langKey='ERP_CR_ACTION_STOP_WORKING' />
                                    </div>
                                    <div className='text-3xl font-bold text-white'>
                                        {reportEmployeeTotal?.[0]?.inactiveEmployeesTotal ?? '--'}
                                    </div>
                                </div>
                                <X className='size-6 text-white' />
                            </div>
                        </CustomCard>

                        {/* Department Distribution Chart */}
                        <CustomCard className='p-4 flex flex-col items-center justify-center '>
                            <div className='text-sm font-semibold mb-2 text-center text-gray-700 dark:text-gray-300'>
                                <LangText langKey='ERP_HR_EMP_FORM_DEPARTMENT' />
                            </div>
                            {isLoadingDepartment ? (
                                <div className='flex items-center justify-center h-[110px]'>
                                    <div className='text-xs text-muted-foreground'>Đang tải...</div>
                                </div>
                            ) : errorDepartment ? (
                                <div className='flex items-center justify-center h-[110px]'>
                                    <div className='text-xs text-red-500'>Lỗi tải dữ liệu</div>
                                </div>
                            ) : (
                                <CustomPieChart
                                    data={departmentChartData}
                                    className='mt-2'
                                    size={100}
                                    totalLabel={departmentChartData.length}
                                    onSliceClick={(item) => handleChartClick('departmentId', item)}
                                />
                            )}
                        </CustomCard>

                        {/* Employee Role Chart */}
                        <CustomCard className='p-4 flex flex-col items-center justify-center '>
                            <div className='text-sm font-semibold mb-2 text-center text-gray-700 dark:text-gray-300'>
                                <LangText langKey='ERP_HR_EMP_FORM_ROLE' />
                            </div>
                            <CustomPieChart
                                data={roleChartData}
                                className='mt-2'
                                size={100}
                                totalLabel={roleChartData.length}
                                onSliceClick={(item) => handleChartClick('positionId', item)}
                            />
                        </CustomCard>

                        {/* Training Major Chart */}
                        <CustomCard className='p-4 flex flex-col items-center justify-center '>
                            <div className='text-sm font-semibold mb-2 text-center text-gray-700 dark:text-gray-300'>
                                <LangText langKey='ERP_HR_EMP_FORM_TRAIN_MAJOR' />
                            </div>
                            <CustomPieChart
                                data={traMajorChartData}
                                className='mt-2'
                                size={100}
                                totalLabel={traMajorChartData.length}
                                onSliceClick={(item) => handleChartClick('traMajId', item)}
                            />
                        </CustomCard>
                    </div>

                    <EmployeeTable
                        isLoading={isLoading}
                        columns={columns}
                        departmentDataOptions={departmentDataOptions ?? []}
                        data={allEmployees}
                        meta={{
                            onDeactivate: handleDeactivate,
                            onDelete: handleDelete,
                            onActivate: (id: number) => {
                                employeeApi
                                    .updateStatus(id, { isActived: 1 })
                                    .then(() => {
                                        toastSuccess({ keyLang: 'Kích hoạt lại nhân viên thành công' })
                                        queryClient.invalidateQueries({ queryKey: ['employees'] })
                                        queryClient.invalidateQueries({ queryKey: ['report-employee-total'] })
                                        queryClient.invalidateQueries({ queryKey: ['report-employee-department'] })
                                        queryClient.invalidateQueries({ queryKey: ['report-employee-role'] })
                                        refetchAllEmployees()
                                    })
                                    .catch(() => {
                                        toastError({ keyLang: 'Kích hoạt lại nhân viên thất bại' })
                                    })
                            },
                            sortBy: searchParams.get('sortBy') || 'empCode asc',
                            onSort: handleSortBy
                        }}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    >
                        {/* Filters and Search Row */}
                        <div className='flex items-center justify-between gap-3 p-3'>
                            <div className='flex items-center gap-3 flex-1 flex-wrap'>
                                {/* Search Input */}
                                <div className='relative w-full max-w-[230px]'>
                                    <SearchIcon className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                                    <Input
                                        placeholder={t('ERP_HR_TB_SEARCH_PLACEHOLDER')}
                                        className='pl-9 bg-white h-8 rounded'
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                    />
                                </div>

                                {/* Position Filter */}
                                <CusSelectDropdown
                                    allLabel={t('ERP_HR_TB_ALL_ROLES')}
                                    defaultLabel={t('ERP_HR_EMP_FORM_ROLE')}
                                    options={positions ?? []}
                                    paramKey='positionId'
                                    selectedValue={positionIdParam || undefined}
                                    onChange={handleFilterChange}
                                />

                                {/* Degree Filter */}
                                {/* <CusSelectDropdown
                                    allLabel={t('ERP_HR_TB_ALL_DEGREES')}
                                    defaultLabel={t('ERP_HR_EMP_FORM_DEGREE')}
                                    options={degrees ?? []}
                                    paramKey='degreeId'
                                    selectedValue={degreeIdParam || undefined}
                                    onChange={handleFilterChange}
                                /> */}

                                <CusSelectDropdown
                                    allLabel='Tất cả phòng ban'
                                    defaultLabel='Phòng ban'
                                    options={departmentDataOptions ?? []}
                                    paramKey='departmentId'
                                    selectedValue={departmentIdParam || undefined}
                                    onChange={handleFilterChange}
                                />

                                {/* Training Major Filter */}
                                <CusSelectDropdown
                                    allLabel='Tất cả ngành đào tạo'
                                    defaultLabel='Ngành đào tạo'
                                    options={traMajorOptions}
                                    paramKey='traMajId'
                                    selectedValue={traMajIdParam || undefined}
                                    onChange={handleFilterChange}
                                />

                                {/* Status Filter */}
                                <CusSelectDropdown
                                    allLabel='Tất cả trạng thái'
                                    defaultLabel='Trạng thái'
                                    keyAll={true}
                                    options={[
                                        { id: 1, name: 'Hoạt động' },
                                        { id: 0, name: 'Ngừng làm việc' }
                                    ]}
                                    paramKey='isActived'
                                    selectedValue={isActivedParam === 'all' ? undefined : isActivedParam || undefined}
                                    onChange={handleFilterChange}
                                />

                                {/* Clear All Filters Button - Show when any filter is active */}
                                {(positionIdParam || departmentIdParam || traMajIdParam || isActivedParam || keyword) && (
                                    <CustomButton
                                        mode='soft'
                                        size='sm'
                                        color='error'
                                        onClick={() => {
                                            setKeyword('')
                                            setSearchParams({}) // Reset tất cả filters
                                        }}
                                        className='gap-2'
                                    >
                                        <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M6 18L18 6M6 6l12 12'
                                            />
                                        </svg>
                                        <LangText langKey='ERP_CR_COMMON_CLEAR_FILTER' />
                                    </CustomButton>
                                )}
                            </div>

                            {/* Sort Button */}
                            <SortToggleButton isDescending={isDescendingParam} onToggle={toggleSort} />
                        </div>
                    </EmployeeTable>

                    {/* Loading trigger sentinel */}
                    <div ref={lastElementRef} className='h-4 w-full flex justify-center p-2'>
                        {isFetchingNextPage && (
                            <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-primary'></div>
                        )}
                    </div>
                </div>
            </Main>

            {/* Floating Action Bar - Shows when rows are selected */}
            {Object.keys(rowSelection).length > 0 && (
                <div
                    className='fixed bottom-6 z-50 animate-in slide-in-from-bottom duration-300 -translate-x-1/2'
                    style={{
                        left: `calc(50% + ${sidebarOffset}px)`
                    }}
                >
                    <div className='bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl rounded-full px-4 py-2 flex items-center gap-3 whitespace-nowrap'>
                        {/* Close button */}
                        <button
                            onClick={() => setRowSelection({})}
                            className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors'
                            title='Đóng'
                        >
                            <X className='size-4' />
                        </button>

                        {/* Selection count */}
                        <div className='flex items-center gap-2'>
                            {Object.keys(rowSelection).length === 1 ? (
                                // Single selection - Show employee info
                                <>
                                    {(() => {
                                        const selectedIndex = Number(Object.keys(rowSelection)[0])
                                        const selectedEmployee = allEmployees[selectedIndex]
                                        return (
                                            <div className='flex items-center gap-2'>
                                                <img
                                                    src={
                                                        selectedEmployee?.empImage ||
                                                        'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'
                                                    }
                                                    alt={selectedEmployee?.empFirstName}
                                                    className='size-6 rounded-full object-contain'
                                                />
                                                <span className='text-sm font-medium whitespace-nowrap'>
                                                    {selectedEmployee?.empFirstName} {selectedEmployee?.empLastName}
                                                </span>
                                            </div>
                                        )
                                    })()}
                                </>
                            ) : (
                                // Multiple selection
                                <div className='bg-blue-600 text-white px-2.5 py-0.5 rounded-full text-sm font-medium'>
                                    {Object.keys(rowSelection).length}
                                </div>
                            )}
                            <span className='text-sm text-muted-foreground whitespace-nowrap'>
                                {Object.keys(rowSelection).length === 1 ? '' : 'chưa có thao tác'}
                            </span>
                        </div>

                        {/* Divider */}
                        <div className='h-6 w-px bg-gray-200 dark:bg-gray-700' />

                        {/* Actions */}
                        {Object.keys(rowSelection).length === 1 && (
                            <>
                                {(() => {
                                    const selectedIndex = Number(Object.keys(rowSelection)[0])
                                    const selectedEmployee = allEmployees[selectedIndex]
                                    return (
                                        <>
                                            <Link to={`/hrm/employee-view/${selectedEmployee?.id}`}>
                                                <button
                                                    className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                    title={t('ERP_COMMON_VIEW_DETAIL')}
                                                >
                                                    <EyeIcon className='size-4' />
                                                    <LangText langKey='ERP_COMMON_VIEW_DETAIL' />
                                                </button>
                                            </Link>
                                            <Link to={`/hrm/employee-edit/${selectedEmployee?.id}`}>
                                                <button
                                                    className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                    title={t('ERP_COMMON_MODIFY')}
                                                >
                                                    <Pencil className='size-4' />
                                                    <LangText langKey='ERP_COMMON_MODIFY' />
                                                </button>
                                            </Link>
                                            <button
                                                className={
                                                    selectedEmployee?.isActived === 0
                                                        ? 'p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                        : 'p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded-full transition-colors flex items-center gap-2 text-sm cursor-pointer'
                                                }
                                                onClick={() => {
                                                    if (selectedEmployee) {
                                                        handleDelete(
                                                            selectedEmployee.id,
                                                            `${selectedEmployee.empFirstName} ${selectedEmployee.empLastName}`,
                                                            selectedEmployee.empCode,
                                                            selectedEmployee.isActived === 1 ? 1 : 0
                                                        )
                                                    }
                                                }}
                                                title={
                                                    selectedEmployee?.isActived === 0
                                                        ? t('ERP_CR_ACTION_ACTIVE_AGAIN')
                                                        : t('ERP_DIA_DEACTIVATE_BTN')
                                                }
                                            >
                                                {selectedEmployee?.isActived === 0 ? (
                                                    <>
                                                        <RefreshCw className='size-4 text-green-600' />
                                                        <LangText langKey='ERP_CR_ACTION_ACTIVE_AGAIN' />
                                                    </>
                                                ) : (
                                                    <>
                                                        <Trash2 className='size-4 text-destructive' />
                                                        <LangText langKey='ERP_DIA_DEACTIVATE_BTN' />
                                                    </>
                                                )}
                                            </button>
                                        </>
                                    )
                                })()}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Dialog cho ngừng làm việc */}
            <CustomAlertDialog open={deactivateDialogOpen} onOpenChange={setDeactivateDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>Xác nhận ngừng làm việc</CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            Bạn có chắc chắn muốn ngừng làm việc với nhân viên{' '}
                            <span className='font-semibold text-foreground'>
                                {selectedEmployee?.name} - {selectedEmployee?.code}
                            </span>
                            ? Nhân viên sẽ được chuyển sang trạng thái ngừng làm việc.
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_DIA_CANCEL_BTN' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDeactivate}
                            className='bg-orange-600 hover:bg-orange-700 text-white'
                            disabled={deactivateMutation.isPending}
                        >
                            {deactivateMutation.isPending ? 'Đang xử lý...' : 'Ngừng làm việc'}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>

            {/* Dialog cho xóa */}
            <CustomAlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <CustomAlertDialogContent>
                    <CustomAlertDialogHeader>
                        <CustomAlertDialogTitle>Xác nhận xóa nhân viên</CustomAlertDialogTitle>
                        <CustomAlertDialogDescription>
                            Bạn có chắc chắn muốn xóa nhân viên{' '}
                            <span className='font-semibold text-foreground'>
                                {selectedEmployee?.name} - {selectedEmployee?.code}
                            </span>
                            ? Hành động này không thể hoàn tác.
                        </CustomAlertDialogDescription>
                    </CustomAlertDialogHeader>
                    <CustomAlertDialogFooter className='mt-5'>
                        <CustomAlertDialogCancel>
                            <LangText langKey='ERP_DIA_CANCEL_BTN' />
                        </CustomAlertDialogCancel>
                        <CustomAlertDialogAction
                            onClick={confirmDelete}
                            className='bg-red-600 hover:bg-red-700 text-white'
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                        </CustomAlertDialogAction>
                    </CustomAlertDialogFooter>
                </CustomAlertDialogContent>
            </CustomAlertDialog>
        </div>
    )
}
