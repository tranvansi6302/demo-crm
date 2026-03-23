import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'

import QuotationList from './quotations/quotation-list'
import ReceiptList from './receipts/receipt-list'
import TransferList from './transfers/transfer-list'
import ReturnList from './returns/return-list'

export const labRouter = [
    {
        path: '/labs/quotations',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <QuotationList />
            </Suspense>
        )
    },
    {
        path: '/labs/receipts',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ReceiptList />
            </Suspense>
        )
    },
    {
        path: '/labs/transfers',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <TransferList />
            </Suspense>
        )
    },
    {
        path: '/labs/returns/approve-results',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ReturnList />
            </Suspense>
        )
    },
    {
        path: '/labs/returns/testing-results',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ReturnList />
            </Suspense>
        )
    },
    {
        path: '/labs/returns/results-final',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ReturnList />
            </Suspense>
        )
    }
    // {
    //     path: '/labs/quotations/add',
    //     element: (
    //         <Suspense fallback={<LoadingOverlay />}>
    //             <QuotationAdd open={true} setOpen={() => {}} />
    //         </Suspense>
    //     )
    // }
]
