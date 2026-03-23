import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import ProcessStatistic from './index'

export const processStatisticRouter = [
    {
        path: '/process-statistic',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ProcessStatistic />
            </Suspense>
        )
    }
]
