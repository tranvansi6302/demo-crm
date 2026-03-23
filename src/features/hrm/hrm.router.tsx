import { Suspense } from 'react'
import { LoadingOverlay } from '~/components/loading-overlay'

import { NationList } from './defines/hr-define-nations/hr-define-nation-list'
import { ReligionList } from './defines/hr-define-religions/hr-define-religion-list'
import { TrainingMajorList } from './defines/hr-define-training-majors/hr-define-training-major-list'

import { MaritalList } from './defines/hr-define-maritals/hr-define-marital-list'

import { EmployeeVerifyList } from './defines/hr-define-employee-verifies/hr-define-employee-verify-list'

import { HourPerDayList } from './defines/hr-define-hour-per-days/hr-hour-per-day-list'
import { HourPerWeekList } from './defines/hr-define-hour-per-weeks/hr-define-hour-per-week-list'
import { SalaryStructureList } from './defines/hr-define-salary-structures/hr-define-salary-structure-list'
import EmployeeAdd from './employees/employee-add'

import { BankList } from './defines/hr-define-banks/hr-define-bank-list'
import { ContractTypeList } from './defines/hr-define-contract-types/hr-define-contract-type-list'
import { DegreeList } from './defines/hr-define-degrees/hr-define-degree-list'
import { EmployeeRoleList } from './defines/hr-define-employee-roles/hr-define-employee-role-list'
import EmployeeEdit from './employees/employee-edit/index-new'
import EmployeeList from './employees/employee-list'
import { EmployeeView } from './employees/employee-view'
import PermissionGroupAdd from './permission-groups/permission-group-add'
import PermissionGroupEdit from './permission-groups/permission-group-edit'
import PermissionGroupList from './permission-groups/permission-group-list'
import UserList from '../sys/sys-users/sys-user-list'
import UserAddPage from '../sys/sys-users/sys-user-add-page'

export const hrmRouter = [
    {
        path: '/update-info/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeEdit />
            </Suspense>
        )
    },
    {
        path: '/hrm/employees',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeList />
            </Suspense>
        )
    },
    {
        path: '/users',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <UserList />
            </Suspense>
        )
    },
    {
        path: '/users/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <UserAddPage />
            </Suspense>
        )
    },
    {
        path: '/hrm/employee-add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeAdd />
            </Suspense>
        )
    },
    {
        path: '/hrm/employee-edit/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeEdit />
            </Suspense>
        )
    },
    {
        path: '/hrm/employee-view/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeView />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/degrees',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <DegreeList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/religions',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ReligionList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/training-majors',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <TrainingMajorList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/nations',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <NationList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/banks',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <BankList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/maritals',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <MaritalList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/contract-types',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <ContractTypeList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/employee-verifies',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeVerifyList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/employee-roles',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <EmployeeRoleList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/hour-per-days',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <HourPerDayList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/hour-per-weeks',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <HourPerWeekList />
            </Suspense>
        )
    },
    {
        path: '/hrm/defines/salary-structures',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <SalaryStructureList />
            </Suspense>
        )
    },
    {
        path: '/permission-groups',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <PermissionGroupList />
            </Suspense>
        )
    },
    {
        path: '/permission-groups/add',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <PermissionGroupAdd />
            </Suspense>
        )
    },
    {
        path: '/permission-groups/edit/:id',
        element: (
            <Suspense fallback={<LoadingOverlay />}>
                <PermissionGroupEdit />
            </Suspense>
        )
    }
]
