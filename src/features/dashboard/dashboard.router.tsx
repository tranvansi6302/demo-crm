import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { Dashboard } from '../homes'
import { Welcome } from './pages'
import WelcomeDashboard from './pages/welcome-dashboard'
import StatisticsDemo from '../homes/_components'

export const dashboardRouter = [
    {
        path: '/welcome',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <Welcome />
            </Suspense>
        )
    },
    {
        path: '/welcome-dashboard',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <WelcomeDashboard />
            </Suspense>
        )
    },
    {
        path: '/dashboard',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <Dashboard />
            </Suspense>
        )
    },
    {
        path: '/statistics-demo',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <StatisticsDemo />
            </Suspense>
        )
    }
]
