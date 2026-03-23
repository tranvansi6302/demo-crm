import { useQuery } from '@tanstack/react-query'
import { BriefcaseIcon, ChevronLeftIcon, Edit, LandmarkIcon, MenuIcon, PhoneIcon, UserIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
    CustomTooltip,
    CustomTooltipContent,
    CustomTooltipProvider,
    CustomTooltipTrigger
} from '~/components/customs/cus-tooltip'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { useTrans } from '~/hooks/use-trans'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { cn } from '~/utils/cns'
import { employeeApi } from '../employee.api'
import LangText from '~/components/lang-text'

export function EmployeeView() {
    const { id } = useParams<{ id: string }>()
    const t = useTrans()
    const [activeSection, setActiveSection] = useState('section-general')
    const [highlightedSection, setHighlightedSection] = useState<string | null>(null)
    const [isCollapsed, setIsCollapsed] = useState(false)

    const { data: employee, isLoading } = useQuery({
        queryKey: ['employee', id],
        queryFn: () => employeeApi.getById(Number(id)),
        enabled: !!id
    })

    const formatDate = (timestamp: number) => {
        if (!timestamp) return '-'
        return new Date(timestamp * 1000).toLocaleDateString('vi-VN')
    }

    // Scroll to section with highlight
    const scrollToSection = (sectionId: string) => {
        const element = document.getElementById(sectionId)
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
            setActiveSection(sectionId)

            // Highlight section for 3 seconds
            setHighlightedSection(sectionId)
            setTimeout(() => {
                setHighlightedSection(null)
            }, 3000)
        }
    }

    // Track active section on scroll
    useEffect(() => {
        const handleScroll = () => {
            const sections = ['section-general', 'section-contact', 'section-work', 'section-bank']
            const scrollPosition = window.scrollY + 100

            for (const sectionId of sections) {
                const element = document.getElementById(sectionId)
                if (element) {
                    const { offsetTop, offsetHeight } = element
                    if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
                        setActiveSection(sectionId)
                        break
                    }
                }
            }
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    if (isLoading) {
        return (
            <div className='flex h-screen items-center justify-center'>
                <div className='text-lg'>Đang tải...</div>
            </div>
        )
    }

    if (!employee) {
        return (
            <div className='flex h-screen items-center justify-center'>
                <div className='text-lg'>Không tìm thấy nhân viên</div>
            </div>
        )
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

            <Main className='flex-1 pb-0 bg-[#f9f9f9] dark:bg-[#1E1E1E] overflow-hidden relative'>
                {/* Background Pattern - Full Page */}
                <div
                    className='absolute inset-0 z-0'
                    style={{
                        backgroundImage: 'url(https://wallpaperswide.com/download/colorful_background_9-wallpaper-2048x1152.jpg)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        opacity: 0.5,
                        height: '200px'
                    }}
                />

                <div className='h-full flex  relative z-10'>
                    {/* Left Sidebar - Full Height */}
                    <div
                        className={cn(
                            'bg-white/95 dark:bg-[#18181B]/95 rounded backdrop-blur-sm border-r flex flex-col transition-all duration-300 relative',
                            isCollapsed ? 'w-16' : 'w-[280px]'
                        )}
                    >
                        {/* Top Bar - Edit & Collapse Toggle */}
                        <div
                            className={`flex items-center  px-3 py-2 border-b ${
                                isCollapsed ? 'justify-center mr-2' : 'justify-between'
                            }`}
                        >
                            {!isCollapsed && employee.isActived === 1 && (
                                <div className='px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full'>
                                    <LangText langKey='ERP_CR_ACTION_WORKING' />
                                </div>
                            )}

                            <div className='flex items-center gap-2 ml-auto'>
                                {!isCollapsed && (
                                    <Link
                                        to={`/hrm/employee-edit/${id}`}
                                        className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors'
                                    >
                                        <Edit className='w-4 h-4 text-gray-600 dark:text-gray-400' />
                                    </Link>
                                )}
                                <CustomTooltipProvider>
                                    <CustomTooltip>
                                        <CustomTooltipTrigger asChild>
                                            <button
                                                type='button'
                                                onClick={() => setIsCollapsed(!isCollapsed)}
                                                className='p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors'
                                            >
                                                {isCollapsed ? (
                                                    <MenuIcon className='w-4 h-4' />
                                                ) : (
                                                    <ChevronLeftIcon className='w-4 h-4' />
                                                )}
                                            </button>
                                        </CustomTooltipTrigger>
                                        <CustomTooltipContent side='right' sideOffset={5}>
                                            {isCollapsed ? 'Mở rộng' : 'Thu gọn'}
                                        </CustomTooltipContent>
                                    </CustomTooltip>
                                </CustomTooltipProvider>
                            </div>
                        </div>

                        {/* Collapsed State - Avatar Only */}
                        {isCollapsed && (
                            <div className='flex flex-col items-center p-3'>
                                <div className='h-10 w-10 rounded-full overflow-hidden border-2 border-green-500'>
                                    <img
                                        src={employee?.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'}
                                        alt={employee.empFirstName + ' ' + employee.empLastName}
                                        className='h-full w-full object-cover'
                                    />
                                </div>
                            </div>
                        )}

                        {/* Profile Card */}
                        {!isCollapsed && (
                            <div className='p-4 border-b'>
                                <div className='flex flex-col items-center text-center'>
                                    <div className='h-20 w-20 rounded-full overflow-hidden border border-gray-300 mb-3'>
                                        <img
                                            src={employee?.empImage || 'https://cdn-icons-png.flaticon.com/128/5530/5530933.png'}
                                            alt={employee.empFirstName + ' ' + employee.empLastName}
                                            className='h-full w-full object-cover'
                                        />
                                    </div>
                                    <h2 className='text-lg font-bold'>
                                        {employee.empFirstName} {employee.empLastName}
                                    </h2>
                                    <p className='text-xs text-muted-foreground mt-1'>{employee.empCode}</p>
                                </div>
                            </div>
                        )}

                        {/* Navigation */}
                        <nav className='flex flex-col gap-1 px-2 mt-2'>
                            <CustomTooltipProvider>
                                <CustomTooltip>
                                    <CustomTooltipTrigger asChild>
                                        <button
                                            type='button'
                                            onClick={() => scrollToSection('section-general')}
                                            className={cn(
                                                'text-left text-sm transition-colors border-l-2 border-transparent flex items-center',
                                                isCollapsed ? 'px-3 py-2 justify-center' : 'px-3 py-2 gap-2',
                                                activeSection === 'section-general'
                                                    ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 font-medium border-blue-600'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-transparent'
                                            )}
                                        >
                                            <UserIcon className='w-4 h-4 shrink-0' />
                                            {!isCollapsed && <LangText langKey='ERP_HR_EMP_FORM_BASIC_INFO' />}
                                        </button>
                                    </CustomTooltipTrigger>
                                    {isCollapsed && (
                                        <CustomTooltipContent side='right' sideOffset={5}>
                                            <LangText langKey='ERP_HR_EMP_FORM_BASIC_INFO' />
                                        </CustomTooltipContent>
                                    )}
                                </CustomTooltip>

                                <CustomTooltip>
                                    <CustomTooltipTrigger asChild>
                                        <button
                                            type='button'
                                            onClick={() => scrollToSection('section-contact')}
                                            className={cn(
                                                'text-left text-sm transition-colors border-l-2 border-transparent flex items-center',
                                                isCollapsed ? 'px-3 py-2 justify-center' : 'px-3 py-2 gap-2',
                                                activeSection === 'section-contact'
                                                    ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 font-medium border-blue-600'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-transparent'
                                            )}
                                        >
                                            <PhoneIcon className='w-4 h-4 shrink-0' />
                                            {!isCollapsed && <LangText langKey='ERP_HR_EMP_FORM_CONTACT_INFO' />}
                                        </button>
                                    </CustomTooltipTrigger>
                                    {isCollapsed && (
                                        <CustomTooltipContent side='right' sideOffset={5}>
                                            <LangText langKey='ERP_HR_EMP_FORM_CONTACT_INFO' />
                                        </CustomTooltipContent>
                                    )}
                                </CustomTooltip>

                                <CustomTooltip>
                                    <CustomTooltipTrigger asChild>
                                        <button
                                            type='button'
                                            onClick={() => scrollToSection('section-work')}
                                            className={cn(
                                                'text-left text-sm transition-colors border-l-2 border-transparent flex items-center',
                                                isCollapsed ? 'px-3 py-2 justify-center' : 'px-3 py-2 gap-2',
                                                activeSection === 'section-work'
                                                    ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 font-medium border-blue-600'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-transparent'
                                            )}
                                        >
                                            <BriefcaseIcon className='w-4 h-4 shrink-0' />
                                            {!isCollapsed && <LangText langKey='ERP_HR_EMP_FORM_JOB_INFO' />}
                                        </button>
                                    </CustomTooltipTrigger>
                                    {isCollapsed && (
                                        <CustomTooltipContent side='right' sideOffset={5}>
                                            <LangText langKey='ERP_HR_EMP_FORM_JOB_INFO' />
                                        </CustomTooltipContent>
                                    )}
                                </CustomTooltip>

                                <CustomTooltip>
                                    <CustomTooltipTrigger asChild>
                                        <button
                                            type='button'
                                            onClick={() => scrollToSection('section-bank')}
                                            className={cn(
                                                'text-left text-sm transition-colors border-l-2 border-transparent flex items-center',
                                                isCollapsed ? 'px-3 py-2 justify-center' : 'px-3 py-2 gap-2',
                                                activeSection === 'section-bank'
                                                    ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 font-medium border-blue-600'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-transparent'
                                            )}
                                        >
                                            <LandmarkIcon className='w-4 h-4 shrink-0' /> {/* Reusing BriefcaseIcon for bank */}
                                            {!isCollapsed && <LangText langKey='ERP_HR_EMP_FORM_BANK_INFO' />}
                                        </button>
                                    </CustomTooltipTrigger>
                                    {isCollapsed && (
                                        <CustomTooltipContent side='right' sideOffset={5}>
                                            <LangText langKey='ERP_HR_EMP_FORM_BANK_INFO' />
                                        </CustomTooltipContent>
                                    )}
                                </CustomTooltip>
                            </CustomTooltipProvider>
                        </nav>
                    </div>

                    {/* Right Content Area */}
                    <div className='flex-1 flex flex-col overflow-hidden'>
                        {/* Content Area - Scrollable */}
                        <div className='flex-1 overflow-y-auto scrollbar-hide'>
                            <div className='w-full space-y-3 px-3 pb-6'>
                                {/* Section: Thông tin cơ bản */}
                                <div
                                    id='section-general'
                                    className={cn(
                                        'scroll-mt-6 bg-white p-6 transition-all duration-500 rounded shadow',
                                        highlightedSection === 'section-general'
                                            ? 'border-2 border-blue-500 shadow-lg shadow-blue-100 dark:shadow-blue-900/20'
                                            : 'border-2 border-transparent'
                                    )}
                                >
                                    <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                        <UserIcon className='w-5 h-5' />
                                        <LangText langKey='ERP_HR_EMP_FORM_BASIC_INFO' />
                                    </h2>
                                    <div className='grid grid-cols-2 gap-x-8 gap-y-4'>
                                        {/* Row 1 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_EMP_CODE' value={employee.empCode} />
                                        <InfoRow label='ERP_HR_EMP_FORM_CITIZEN_ID' value={employee.empCitizenIdentity} />

                                        {/* Row 2 */}
                                        <InfoRow label='Họ và tên' value={employee.empFirstName + ' ' + employee.empLastName} />
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_ISSUE_DATE'
                                            value={formatDate(employee.empCitizenIdentityDate)}
                                        />

                                        {/* Row 3 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_GENDER' value={!employee.empGender ? 'Nam' : 'Nữ'} />
                                        <InfoRow label='ERP_HR_EMP_FORM_ISSUE_PLACE' value={employee.empCitizenIdentityPlace} />

                                        {/* Row 4 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_BIRTHDAY' value={formatDate(employee.empBirthday)} />
                                        <InfoRow label='ERP_HR_EMP_FORM_TAX_PERSONAL' value={employee.empTaxCode} />

                                        {/* Row 5 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_NATIONALITY' value={employee.countryName} />
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_BIRTH_PLACE'
                                            value={employee?.empPlaceOfBirthName?.fullName}
                                        />

                                        {/* Row 6 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_ETHNICITY' value={employee.nationName} />
                                        <div></div>

                                        {/* Row 7 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_RELIGION' value={employee.religionName} />
                                        <div></div>

                                        {/* Row 8 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_MARITAL' value={employee.maritalStatusName} />
                                    </div>
                                </div>

                                {/* Section: Thông tin liên hệ */}
                                <div
                                    id='section-contact'
                                    className={cn(
                                        'scroll-mt-6 bg-white p-6 transition-all duration-500 rounded shadow',
                                        highlightedSection === 'section-contact'
                                            ? 'border-2 border-blue-500 shadow-lg shadow-blue-100 dark:shadow-blue-900/20'
                                            : 'border-2 border-transparent'
                                    )}
                                >
                                    <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                        <PhoneIcon className='w-5 h-5' />
                                        <LangText langKey='ERP_HR_EMP_FORM_CONTACT_INFO' />
                                    </h2>
                                    <div className='grid grid-cols-2 gap-x-8 gap-y-4'>
                                        {/* Row 1 */}
                                        <InfoRow label='Email' value={employee.empEmail} />
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_PROVINCE'
                                            value={employee.ward?.provinceInfoV2?.fullName}
                                        />

                                        {/* Row 2 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_PHONE' value={employee.empTel} />
                                        <InfoRow label='ERP_HR_EMP_FORM_WARD' value={employee.ward?.wardsInfoV2?.fullName} />

                                        {/* Row 3 */}
                                        <div></div>
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_PERMANENT_ADDRESS'
                                            value={employee.empPlaceOfResidenceAddress}
                                        />
                                    </div>
                                </div>

                                {/* Section: Thông tin công việc */}
                                <div
                                    id='section-work'
                                    className={cn(
                                        'scroll-mt-6 bg-white p-6 transition-all duration-500 rounded shadow',
                                        highlightedSection === 'section-work'
                                            ? 'border-2 border-blue-500 shadow-lg shadow-blue-100 dark:shadow-blue-900/20'
                                            : 'border-2 border-transparent'
                                    )}
                                >
                                    <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                        <BriefcaseIcon className='w-5 h-5' />
                                        <LangText langKey='ERP_HR_EMP_FORM_JOB_INFO' />
                                    </h2>
                                    <div className='grid grid-cols-2 gap-x-8 gap-y-4'>
                                        {/* Row 1 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_WORK_UNIT' value={employee.employeeCompany?.name} />
                                        <InfoRow label='ERP_HR_EMP_FORM_TAX_COMPANY' value={employee.employeeCompany?.taxCode} />

                                        {/* Row 2 */}
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_DEPARTMENT'
                                            value={employee?.employeeCompanyDepartment[0]?.departmentName}
                                        />
                                        <InfoRow label='ERP_HR_EMP_FORM_EMAIL_COMPANY' value={employee.employeeCompany?.email} />

                                        {/* Row 3 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_ROLE' value={employee.empRoleName} />
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_WEBSITE_COMPANY'
                                            value={employee.employeeCompany?.website}
                                            link
                                        />

                                        {/* Row 4 */}
                                        <InfoRow
                                            label='ERP_COMMON_STATUS'
                                            value={
                                                employee.isActived === 1 ? t('ERP_CR_ACTION_WORKING') : t('ERP_COMMON_INACTIVE')
                                            }
                                        />
                                        <InfoRow
                                            label='ERP_HR_EMP_FORM_PERMANENT_ADDRESS'
                                            value={employee.employeeCompany?.address}
                                        />

                                        {/* Row 5 */}
                                        <InfoRow label='ERP_HR_EMP_FORM_JOIN_DATE' value={formatDate(employee.empJoinedDate)} />
                                        <InfoRow label='ERP_HR_EMP_FORM_DEGREE' value={employee.degreeName} />

                                        {/* Row 6 */}
                                        <div></div>
                                        <InfoRow label='ERP_HR_EMP_FORM_EDUCATION_LEVEL' value={employee.empEducationLevel} />

                                        {/* Row 7 */}
                                        <div></div>
                                        <InfoRow label='ERP_HR_EMP_FORM_TRAIN_MAJOR' value={employee.traMajName} />
                                    </div>
                                </div>

                                {/* Section: Thông tin ngân hàng */}
                                <div
                                    id='section-bank'
                                    className={cn(
                                        'scroll-mt-6 bg-white p-6 transition-all duration-500 rounded shadow',
                                        highlightedSection === 'section-bank'
                                            ? 'border-2 border-blue-500 shadow-lg shadow-blue-100 dark:shadow-blue-900/20'
                                            : 'border-2 border-transparent'
                                    )}
                                >
                                    <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                                        <LandmarkIcon className='w-5 h-5' />
                                        <LangText langKey='ERP_HR_EMP_FORM_BANK_INFO' />
                                    </h2>
                                    <div className='grid grid-cols-2 gap-x-8 gap-y-4'>
                                        <InfoRow label='ERP_HR_EMP_FORM_BANK' value={employee.bankName} />
                                        <InfoRow label='ERP_HR_EMP_FORM_BANK_ACCOUNT' value={employee.empAccountNumber} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Main>
        </div>
    )
}

// function CollapsibleSection({
//     title,
//     children,
//     defaultOpen = false
// }: {
//     title: string
//     children: React.ReactNode
//     defaultOpen?: boolean
// }) {
//     const [isOpen, setIsOpen] = useState(defaultOpen)

//     return (
//         <CustomCard className='overflow-hidden rounded'>
//             <button
//                 onClick={() => setIsOpen(!isOpen)}
//                 className='w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors'
//             >
//                 <h3 className='text-sm font-semibold text-blue-600 dark:text-blue-400'>{title}</h3>
//                 <svg
//                     className={cn('w-5 h-5 text-gray-500 transition-transform', isOpen && 'rotate-180')}
//                     fill='none'
//                     viewBox='0 0 24 24'
//                     stroke='currentColor'
//                 >
//                     <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
//                 </svg>
//             </button>
//             {isOpen && <div className='px-6 pb-6'>{children}</div>}
//         </CustomCard>
//     )
// }

function InfoRow({ label, value, link }: { label: string; value?: string | null; link?: boolean }) {
    return (
        <div className='flex items-start gap-4'>
            <span className='text-sm text-muted-foreground min-w-[140px]'>
                <LangText langKey={label} />
            </span>
            {link && value ? (
                <a
                    href={value}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-sm font-medium flex-1 text-blue-600 hover:text-blue-800 hover:underline'
                >
                    {value}
                </a>
            ) : (
                <span className='text-sm font-medium flex-1'>{value || '-'}</span>
            )}
        </div>
    )
}
