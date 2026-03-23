import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { DefineFileCate } from './df-file-cate/df-file-cate-list'
import { DefineUploadFile } from './df-upload-file/df-upload-file-list'
import { DefineUnitList } from './df-unit/df-unit-list'
import { DefineTestMethodList } from './df-test-method-catalog/df-test-method-catalog-list'
import { DefinePricingCatalog } from './df-pricing-catalog/df-pricing-catalog-list'
import { CusServiceCatalogList } from '../customers/defines/cr-service-catalog/cr-service-catalog-list'
import { CusPricingList } from '../pricing/pricing-list'
import { AddPricing } from '../pricing/pricing-add'
import { UpdatePricing } from '../pricing/pricing-edit'
import { DefineMailList } from './df-mail/df-mail-list'
import { DefineLangs } from './df-langs/df-langs-list'

export const defineRouter = [
    {
        path: 'defines/services',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusServiceCatalogList />
            </Suspense>
        )
    },
    {
        path: 'defines/file-category',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineFileCate />
            </Suspense>
        )
    },
    {
        path: '/defines/file-template',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineUploadFile />
            </Suspense>
        )
    },
    {
        path: '/defines/unit',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineUnitList />
            </Suspense>
        )
    },
    {
        path: '/defines/method',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineTestMethodList />
            </Suspense>
        )
    },
    {
        path: '/defines/pricing-catalog',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusPricingList />
            </Suspense>
        )
    },
    {
        path: '/defines/pricing-catalog/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <AddPricing />
            </Suspense>
        )
    },
    {
        path: '/defines/pricing-catalog/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <UpdatePricing />
            </Suspense>
        )
    },
    {
        path: '/defines/mails',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineMailList />
            </Suspense>
        )
    },
    {
        path: '/defines/langs',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineLangs />
            </Suspense>
        )
    }
]
