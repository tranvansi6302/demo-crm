# HRM Defines Modules - Remaining Files Guide

This file contains all the code needed for the remaining modules.
Copy each section to the corresponding file path.

## Training Majors Module

### File: src/features/hrm/defines/training-majors/training-major.type.ts

```typescript
import type z from 'zod'
import type { trainingMajorSchema } from './training-major.schema'

export interface TrainingMajorResType {
    id: number
    trainingMajorName: string
}

export interface TrainingMajorFormResType extends z.infer<ReturnType<typeof trainingMajorSchema>> {}
```

### File: src/features/hrm/defines/training-majors/training-major.api.ts

```typescript
import http from '~/config/axios.config'
import type z from 'zod'
import type { trainingMajorSchema } from './training-major.schema'
import type { TrainingMajorResType } from './training-major.type'

export const trainingMajorApi = {
    getAll: () => http.get<TrainingMajorResType[]>('/hrm/TrainingMajor').then((res) => res.data),
    getById: (id: string) => http.get<TrainingMajorResType>(`/hrm/TrainingMajor/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof trainingMajorSchema>>) =>
        http.post('/hrm/TrainingMajor', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof trainingMajorSchema>>) =>
        http.put(`/hrm/TrainingMajor/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/TrainingMajor/${id}`).then((res) => res.data)
}
```

## Nations Module

### File: src/features/hrm/defines/nations/nation.type.ts

```typescript
import type z from 'zod'
import type { nationSchema } from './nation.schema'

export interface NationResType {
    id: number
    nationName: string
}

export interface NationFormResType extends z.infer<ReturnType<typeof nationSchema>> {}
```

### File: src/features/hrm/defines/nations/nation.api.ts

```typescript
import http from '~/config/axios.config'
import type z from 'zod'
import type { nationSchema } from './nation.schema'
import type { NationResType } from './nation.type'

export const nationApi = {
    getAll: () => http.get<NationResType[]>('/hrm/Nation').then((res) => res.data),
    getById: (id: string) => http.get<NationResType>(`/hrm/Nation/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof nationSchema>>) => http.post('/hrm/Nation', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof nationSchema>>) =>
        http.put(`/hrm/Nation/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Nation/${id}`).then((res) => res.data)
}
```

## Banks Module

### File: src/features/hrm/defines/banks/bank.type.ts

```typescript
import type z from 'zod'
import type { bankSchema } from './bank.schema'

export interface BankResType {
    id: string
    bankName: string
}

export interface BankFormResType extends z.infer<ReturnType<typeof bankSchema>> {}
```

### File: src/features/hrm/defines/banks/bank.api.ts

```typescript
import http from '~/config/axios.config'
import type z from 'zod'
import type { bankSchema } from './bank.schema'
import type { BankResType } from './bank.type'

export const bankApi = {
    getAll: () => http.get<BankResType[]>('/hrm/Bank').then((res) => res.data),
    getById: (id: string) => http.get<BankResType>(`/hrm/Bank/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof bankSchema>>) => http.post('/hrm/Bank', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof bankSchema>>) =>
        http.put(`/hrm/Bank/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Bank/${id}`).then((res) => res.data)
}
```

## Maritals Module

### File: src/features/hrm/defines/maritals/marital.type.ts

```typescript
import type z from 'zod'
import type { maritalSchema } from './marital.schema'

export interface MaritalResType {
    id: number
    maritalName: string
}

export interface MaritalFormResType extends z.infer<ReturnType<typeof maritalSchema>> {}
```

### File: src/features/hrm/defines/maritals/marital.api.ts

```typescript
import http from '~/config/axios.config'
import type z from 'zod'
import type { maritalSchema } from './marital.schema'
import type { MaritalResType } from './marital.type'

export const maritalApi = {
    getAll: () => http.get<MaritalResType[]>('/hrm/Marital').then((res) => res.data),
    getById: (id: string) => http.get<MaritalResType>(`/hrm/Marital/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof maritalSchema>>) => http.post('/hrm/Marital', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof maritalSchema>>) =>
        http.put(`/hrm/Marital/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Marital/${id}`).then((res) => res.data)
}
```

## Router Configuration

### File: src/features/hrm/hrm.router.tsx

Add these routes:

```typescript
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
}
```

## Sidebar Configuration

### File: src/config/mock-data.ts

Update the "Định nghĩa" menu items:

```typescript
{
    title: 'Định nghĩa',
    url: '/hrm/defines',
    icon: BookAIcon,
    items: [
        { title: 'Bằng cấp', url: '/hrm/defines/degrees', icon: GraduationCap },
        { title: 'Tôn giáo', url: '/hrm/defines/religions', icon: Church },
        { title: 'Ngành đào tạo', url: '/hrm/defines/training-majors', icon: BookOpen },
        { title: 'Dân tộc', url: '/hrm/defines/nations', icon: Users },
        { title: 'Ngân hàng', url: '/hrm/defines/banks', icon: Building2 },
        { title: 'Tình trạng hôn nhân', url: '/hrm/defines/maritals', icon: Heart }
    ]
}
```
