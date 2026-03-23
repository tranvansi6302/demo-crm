import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import CustomerCatalogAdd from './cr-customer-catalog/cr-customer-catalog-add'
import CustomerCatalogEdit from './cr-customer-catalog/cr-customer-catalog-edit'
import CustomerCatalogList from './cr-customer-catalog/cr-customer-catalog-list'
import DashboardThongKe from './cr-customer-catalog/cr-customer-catalog-statistical'
import CustomerContractAdd from './cr-customer-contract/add-customer-contract'
import CustomerContract from './cr-customer-contract/cr-customer-contract-list'
import CustomerContractEdit from './cr-customer-contract/edit-customer-contract'
import CustomerContractDetail from './cr-customer-contract/detail-customer-contract'
import { CusContractTypeList } from './defines/cr-define-contract-type/cr-define-contract-type-list'
import { FieldList } from './defines/cr-define-field/cr-define-field-list'
import { CusGroupList } from './defines/cr-define-group/cr-define-group-list'
import { CusScaleList } from './defines/cr-define-scale/cr-define-scale-list'
import { CusSourceList } from './defines/cr-define-source/cr-define-source-list'
import { CusStatusList } from './defines/cr-define-status/cr-define-status-list'
import { CusTypeList } from './defines/cr-define-type/cr-define-type-list'
import MaterialForm from './defines/cr-material-catalog/material-catalog-form'
import { MaterialList } from './defines/cr-material-catalog/material-catalog-list'

import { CusServiceCatalogList } from './defines/cr-service-catalog/cr-service-catalog-list'
import { CustomerServiceTypeList } from './defines/cr-service-type/cr-service-type-list'

import ListSupplier from '../supplier/list-supplier/list-supplier'
import MaterialDashboard from './defines/cr-material-catalog/material-catalog-dashboard'
import { CusServiceGroupList } from './defines/cr-service-group/cr-service-group-list'
import { BankList } from '../hrm/defines/hr-define-banks/hr-define-bank-list'

export const crmRouter = [
    {
        path: '/crm/dashboard',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DashboardThongKe />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/field',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <FieldList />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/group',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusGroupList />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/scale',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusScaleList />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/type',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusTypeList />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/status',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusStatusList />
            </Suspense>
        )
    },
    {
        path: '/crm/defines/source',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusSourceList />
            </Suspense>
        )
    },
    {
        path: '/crm/customer-catalog',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerCatalogList />
            </Suspense>
        )
    },
    {
        path: '/crm/customer-catalog-add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerCatalogAdd />
            </Suspense>
        )
    },
    {
        path: '/crm/customer-catalog/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerCatalogEdit />
            </Suspense>
        )
    },
    {
        path: '/crm/contract-type',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusContractTypeList />
            </Suspense>
        )
    },
    {
        path: '/crm/contract/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContractAdd />
            </Suspense>
        )
    },
    {
        path: '/crm/contract',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContract />
            </Suspense>
        )
    },
    {
        path: '/crm/service-catalog',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusServiceCatalogList />
            </Suspense>
        )
    },
    {
        path: '/crm/contract/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContractEdit />
            </Suspense>
        )
    },
    {
        path: '/crm/contract/detail/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerContractDetail />
            </Suspense>
        )
    },
    {
        path: '/crm/service-type',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CustomerServiceTypeList />
            </Suspense>
        )
    },
    {
        path: '/crm/suppliers',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ListSupplier />
            </Suspense>
        )
    },
    {
        path: '/crm/banks',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <BankList />
            </Suspense>
        )
    },
    // {
    //     path: '/crm/suppliers/add',
    //     element: (
    //         <Suspense fallback={<LoadingOverlay />}>
    //             <SupplierForm />
    //         </Suspense>
    //     )
    // },
    // {
    //     path: '/crm/suppliers/edit/:id',
    //     element: (
    //         <Suspense fallback={<LoadingOverlay />}>
    //             <SupplierEditForm />
    //         </Suspense>
    //     )
    // },
    {
        path: '/crm/materials',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MaterialList />
            </Suspense>
        )
    },
    {
        path: '/crm/materials/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MaterialForm />
            </Suspense>
        )
    },
    {
        path: '/crm/materials/edit/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MaterialForm />
            </Suspense>
        )
    },
    {
        path: '/crm/materials/dashboard',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MaterialDashboard />
            </Suspense>
        )
    },
    {
        path: '/defines/service-groups',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CusServiceGroupList />
            </Suspense>
        )
    }
]
