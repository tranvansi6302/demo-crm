import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import { DefineUnitList } from './features/defines/df-unit/df-unit-list'
import { DefineFileCate } from './features/defines/df-file-cate/df-file-cate-list'
import { CusContractTypeList } from './features/customers/defines/cr-define-contract-type/cr-define-contract-type-list'
import { DefineUploadFile } from './features/defines/df-upload-file/df-upload-file-list'
import { DefinePricingCatalog } from './features/defines/df-pricing-catalog/df-pricing-catalog-list'
import { DefineTestMethodList } from './features/defines/df-test-method-catalog/df-test-method-catalog-list'
import CustomerContract from './features/customers/cr-customer-contract/cr-customer-contract-list'
import { CusServiceCatalogList } from './features/customers/defines/cr-service-catalog/cr-service-catalog-list'
import CustomerContractAdd from './features/customers/cr-customer-contract/add-customer-contract'
import CustomerContractEdit from './features/customers/cr-customer-contract/edit-customer-contract'

export const testRouter = [
    {
        path: 'unit',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineUnitList />
            </Suspense>
        )
    },
    {
        path: 'file-category',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineFileCate />
            </Suspense>
        )
    },
    {
        path: 'contract-type',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusContractTypeList />
            </Suspense>
        )
    },
    {
        path: 'uploaded-file',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineUploadFile />
            </Suspense>
        )
    },
    {
        path: 'pricing',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefinePricingCatalog />
            </Suspense>
        )
    },
    {
        path: 'test-method',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DefineTestMethodList />
            </Suspense>
        )
    },
    {
        path: 'contract',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContract />
            </Suspense>
        )
    },
    {
        path: 'contract/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContractAdd />
            </Suspense>
        )
    },
    {
        path: 'contract/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContractEdit />
            </Suspense>
        )
    },
   
]
