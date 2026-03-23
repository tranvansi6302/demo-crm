import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { AddPricing } from './pricing-add'
import { CusPricingList } from './pricing-list'
import { UpdatePricing } from './pricing-edit'

export const pricingRouter = [
    {
        path: '/pricing',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusPricingList />
            </Suspense>
        )
    },
    {
        path: '/pricing/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <AddPricing />
            </Suspense>
        )
    },
    {
        path: '/pricing/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <UpdatePricing />
            </Suspense>
        )
    }
]
