import {
    BadgeCheck,
    BellIcon,
    BookOpen,
    BookType,
    Building2,
    BuildingIcon,
    CardSim,
    ChartPie,
    Church,
    CircleGauge,
    Clock,
    ContactRound,
    CreditCard,
    DollarSign,
    DoorOpen,
    FileCheck,
    FileIcon,
    FileInput,
    FileLock,
    FilePlusCorner,
    Files,
    FileSignature,
    FileText,
    FileTypeCorner,
    FileUser,
    FlaskConical,
    Folder,
    GraduationCap,
    Grid3X3,
    Group,
    GroupIcon,
    Heart,
    HousePlus,
    Layers2,
    LayoutDashboard,
    ListTodo,
    Newspaper,
    RectangleEllipsis,
    Rss,
    SettingsIcon,
    ShieldCheck,
    ShieldCheckIcon,
    SquareUser,
    User2Icon,
    UserCog,
    UserRoundMinus,
    Users,
    UsersRound,
    UserStar,
    type LucideIcon
} from 'lucide-react'
import type { LinkProps } from 'react-router-dom'

export const sidebarData = {
    user: {
        name: 'satnaing',
        email: 'satnaingdev@gmail.com',
        avatar: '/avatars/shadcn.jpg'
    },

    navGroups: [
        {
            title: '',
            items: [
                {
                    title: 'Dashboard',
                    url: '/',
                    icon: LayoutDashboard
                },
                {
                    title: 'Danh mục',
                    url: '/defines/companies',
                    icon: BuildingIcon,
                    items: [
                        { title: 'Doanh nghiệp', url: '/defines/companies', icon: DoorOpen },
                        { title: 'Phòng ban', url: '/defines/general-departments', icon: Building2 },
                        { title: 'Chức vụ', url: '/defines/positions', icon: UserRoundMinus },
                        { title: 'Cấp bậc quản lý', url: '/defines/management-levels', icon: ShieldCheckIcon },
                        { title: 'Nhóm quản lý', url: '/defines/management-groups', icon: Users }
                    ]
                },
                {
                    title: 'Quản lý Người dùng',
                    url: '/users',
                    icon: User2Icon
                },

                {
                    title: 'Quản lý nhân sự',
                    url: '/hrm/employees',
                    icon: SquareUser,
                    items: [
                        { title: 'Hồ sơ', url: '/hrm/employees', icon: GraduationCap },
                        { title: 'Bằng cấp', url: '/hrm/defines/degrees', icon: GraduationCap },
                        { title: 'Ngành đào tạo', url: '/hrm/defines/training-majors', icon: BookOpen },
                        { title: 'Tôn giáo', url: '/hrm/defines/religions', icon: Church },

                        { title: 'Dân tộc', url: '/hrm/defines/nations', icon: Users },
                        { title: 'Ngân hàng', url: '/hrm/defines/banks', icon: Building2 },
                        { title: 'Tình trạng hôn nhân', url: '/hrm/defines/maritals', icon: Heart },
                        { title: 'Loại hợp đồng', url: '/hrm/defines/contract-types', icon: FileIcon },
                        { title: 'Xác thực nhân viên', url: '/hrm/defines/employee-verifies', icon: BadgeCheck },
                        { title: 'Vị trí làm việc', url: '/hrm/defines/employee-roles', icon: UserCog },
                        { title: 'Giờ làm việc/ngày', url: '/hrm/defines/hour-per-days', icon: Clock },
                        { title: 'Giờ làm việc/tuần', url: '/hrm/defines/hour-per-weeks', icon: Clock },
                        { title: 'Cấu trúc lương', url: '/hrm/defines/salary-structures', icon: DollarSign }
                    ]
                },
                {
                    title: 'Quản lý khách hàng',
                    url: '/crm/customer-catalog',
                    icon: Users,
                    items: [
                        { title: 'Khách hàng', url: '/crm/customer-catalog', icon: UserStar },
                        { title: 'Lĩnh vực khách hàng', url: '/crm/defines/field', icon: RectangleEllipsis },
                        { title: 'Nhóm khách hàng', url: '/crm/defines/group', icon: Group },
                        { title: 'Quy mô khách hàng', url: '/crm/defines/scale', icon: Layers2 },
                        { title: 'Loại khách hàng', url: '/crm/defines/type', icon: BookType },
                        { title: 'Trạng thái', url: '/crm/defines/status', icon: ChartPie },
                        { title: 'Nguồn khách hàng', url: '/crm/defines/source', icon: FileUser }
                    ]
                },
                {
                    title: 'Truyền thông nội bộ',
                    url: '/communications-feeds',
                    icon: BellIcon,
                    items: [
                        {
                            title: 'Bảng tin',
                            url: '/communications-feeds',
                            icon: Rss
                        },
                        {
                            title: 'Quản lý bài viết',
                            url: '/communications-internal',
                            icon: Newspaper
                        },
                        {
                            title: 'Quản lý chủ đề',
                            url: '/communications-topics',
                            icon: BookOpen
                        }
                    ]
                },
                {
                    title: 'Thiết lập',
                    url: '/permission-groups',
                    icon: SettingsIcon,
                    items: [
                        {
                            title: 'Nhóm quyền',
                            url: '/permission-groups',
                            icon: FileLock
                        }
                    ]
                }
            ]
        }
    ]
}

export const URL_ICON_MAP: Record<string, LucideIcon> = {
    // ===== Danh mục =====
    '/defines/companies': BuildingIcon,
    '/defines/general-departments': Building2,
    '/defines/positions': UserRoundMinus,
    // '/defines/file-template': Files,

    // ===== Người dùng =====
    '/users': Users,
    '/permission-groups': ShieldCheck,

    // ===== Nhân sự =====
    '/hrm/employees': SquareUser,
    '/hrm/defines/degrees': GraduationCap,
    '/hrm/defines/training-majors': BookOpen,
    '/hrm/defines/religions': Church,
    '/hrm/defines/nations': Users,
    '/hrm/defines/banks': Building2,
    '/hrm/defines/maritals': Heart,
    '/hrm/defines/employee-roles': UserCog,

    // ===== CRM =====
    '/crm/customer-catalog': UserStar,
    '/crm/contract': FileText,
    // '/crm/service-type': Layers,

    // ===== LAB =====
    '/labs/quotations': FileSignature,
    '/labs/receipts': FilePlusCorner,
    '/labs/transfers': FileInput,
    '/labs/returns': FileCheck,
    '/labs/returns/approve-results': ListTodo,
    '/labs/returns/testing-results': Grid3X3,
    '/labs/returns/results-final': FileCheck,

    // ===== Truyền thông =====
    '/communications-feeds': Rss,
    '/communications-internal': Newspaper,
    '/communications-topics': BookOpen,
    '/crm/service-type': CardSim,
    '/crm/defines/type': UsersRound,
    '/defines/services': FlaskConical,

    '/process-statistic': CircleGauge,
    '/dashboard': LayoutDashboard,

    '/crm/materials': HousePlus,
    '/crm/materials/dashboard': CircleGauge,
    '/crm/suppliers': ContactRound,
    '/crm/banks': CreditCard,
    '/defines/service-groups': GroupIcon,
    '/defines/file-template': FileTypeCorner
}

export const getIconByUrl = (url?: LinkProps['to'] | (string & {})): LucideIcon => {
    if (!url) return Folder

    const rawUrl = typeof url === 'string' ? url : url.pathname

    if (!rawUrl) return Folder

    const cleanUrl = rawUrl.split('?')[0].split('#')[0]

    return URL_ICON_MAP[cleanUrl] ?? Folder
}
