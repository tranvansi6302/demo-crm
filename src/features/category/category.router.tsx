import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'
import CateCompanyAdd from './cate-company/cate-company-add'
import CateCompanyEdit from './cate-company/cate-company-edit'
import CateGeneralDepartmentList from './cate-general-departments/cate-general-department-list'
import { ManagementGroupList } from './cate-management-groups/cate-management-group-list'
import { ManagementLevelList } from './cate-management-levels/cate-management-level-list'
import { PositionList } from './cate-positions/cate-position-list'

import CateCompanyList from './cate-company/cate-company-list'

export const categoryRouter = [
    {
        path: '/defines/companies',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CateCompanyList />
            </Suspense>
        )
    },
    {
        path: '/defines/company-add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CateCompanyAdd />
            </Suspense>
        )
    },
    {
        path: '/defines/company-edit/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CateCompanyEdit />
            </Suspense>
        )
    },

    {
        path: '/defines/general-departments',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <CateGeneralDepartmentList />
            </Suspense>
        )
    },
    {
        path: '/defines/positions',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <PositionList />
            </Suspense>
        )
    },
    {
        path: '/defines/management-levels',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ManagementLevelList />
            </Suspense>
        )
    },
    {
        path: '/defines/management-groups',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ManagementGroupList />
            </Suspense>
        )
    }
]
