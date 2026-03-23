import { Navigate, Outlet, useLocation, useRoutes } from 'react-router-dom'
import { authRouter } from './features/auth/auth.router'
import { categoryRouter } from './features/category/category.router'
import { dashboardRouter } from './features/dashboard/dashboard.router'
import { hrmRouter } from './features/hrm/hrm.router'
import { AuthenticatedLayout } from './layouts/authenticated-layout'
import { getSessionAuth } from './utils/session'

import { communicationsRouter } from './features/communications/communication.router'
import { crmRouter } from './features/customers/crm.router'
import { defineRouter } from './features/defines/define.router'
import DemoGetParent from './features/demo/demo-getparent'
import Forbidden403 from './features/errors/403'
import NotFound404 from './features/errors/404'

import { pricingRouter } from './features/pricing/hrm.router'
import { sysRouter } from './features/sys/sys.router'

import { useFetchPermissions } from './hooks/use-fetch-permissions'
import { useAuthStore } from './stores/auth.store'
import { usePermissionStore } from './stores/permission.store'

import { labRouter } from './features/labs/lab.router'
import { processStatisticRouter } from './features/process-statistic/process-statistic.router'

export const ProtectedRoute = () => {
    const { permissions } = usePermissionStore()
    const { info } = useAuthStore()
    const { isLoading, isFetching, data: permissionData } = useFetchPermissions()
    const auth = getSessionAuth()
    const location = useLocation()

    const path = location.pathname.split('?')[0]
    // console.log('path', path)
    // console.log('permissions', permissions)
    const permissionMap = permissionData ?? permissions
    const matchedKey = Object.keys(permissionMap).find((key) => path.startsWith(key))

    const perm = matchedKey ? (permissionMap as any)[matchedKey] : null

    // console.log('Matched Permission:', perm)

    // Chưa login → chặn
    if (!auth?.token) return <Navigate to='/login' />

    // Exception for /welcome
    if (path === '/welcome') return <Outlet />

    // Chưa có thông tin user hoặc permission đang fetch → đợi tránh false 403
    const permissionNotReady = !info || isLoading || isFetching || Object.keys(permissionMap).length === 0
    if (permissionNotReady) return null
    // Không có quyền view → chặn
    // if (!perm?.view) return <Navigate to='/forbidden' />

    return <Outlet />
}
export const PublicRoute = () => {
    const auth = getSessionAuth()
    if (auth?.token) {
        return <Navigate to='/welcome' />
    }
    return <Outlet />
}

export const AppRouter = () =>
    useRoutes([
        {
            path: '',
            element: <ProtectedRoute />,
            children: [
                {
                    path: '',
                    element: <AuthenticatedLayout />,

                    children: [
                        ...dashboardRouter,
                        ...hrmRouter,
                        ...categoryRouter,
                        ...communicationsRouter,
                        ...crmRouter,
                        ...defineRouter,
                        ...labRouter,
                        ...pricingRouter,
                        ...sysRouter,

                        ...processStatisticRouter
                    ]
                }
            ]
        },

        {
            path: '',
            element: <PublicRoute />,
            children: [
                {
                    ...authRouter
                }
            ]
        },
        {
            path: '/forbidden',
            element: <Forbidden403 />
        },

        {
            path: '*',
            element: <NotFound404 />
        },
        {
            path: '/demo',
            element: <DemoGetParent />
        }
    ])
